# IBM processors

IBM processors are named by family and revision. This page shows how to list
them, how to read their properties, the ones that do not change and the ones
that change with each calibration, and how they are kept stable.

Everything runs on the fake backend `FakeFez`, so you need no account, only
`rising` with its `web` extra.

## Families and revisions

The family, a bird name, indicates the size and connectivity; the revision, the
design improvements within the family:

| Family    | Topology               | Revisions                                              |
| --------- | ---------------------- | ------------------------------------------------------ |
| Nighthawk | grid · 120 qubits      | r1 (Dec 2025) · r2 (Sep 2026, fast reset)              |
| Heron     | heavy hex · 156 qubits | r1 (133 q) · r2 (2024) · r3 (2025)                     |
| Retired   | several                | Canary · Falcon · Egret · Hummingbird · Osprey · Eagle |

Revision 2 of Nighthawk adds a fast reset on each qubit, which greatly increases
the circuits per second. Revisions 2 and 3 of Heron have tunable couplers and
flexible high-density wiring; revision 3 improved coherence, fidelity and
readout.

## List backends

Processors are named `ibm_` followed by a city name, which does not say where
the machine is. From the service:

```python no-run
service.backends(simulator=False, operational=True, min_num_qubits=100)
service.backend("ibm_fez")
service.least_busy(operational=True, min_num_qubits=100)
```

`backends` lists the ones available to you, with filters such as `simulator`,
`operational` or `min_num_qubits`. `backend` returns one by name and
`least_busy` returns the one with the fewest jobs in the queue. You can also see
them on the Compute resources page of the platform.

### Before you look, bet

On a processor, not all operations last the same. A two-qubit gate, the CZ, is
among the fastest things it does; measuring a qubit is slower, because the
signal has to be read. We are going to query Fez. First, bet: how many times
longer does a measurement last than a CZ?

<details>
<summary>Result</summary>

About 20 times: a measurement lasts $1.56\,\mu s$ and the CZ $84\,ns$; the ratio
is $18.5$.

</details>

## Static information

Some information hardly changes: name, number of qubits, processor type and
version. With the fake backend Fez we see it without an account:

```python
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()
print(backend.name, backend.num_qubits, backend.processor_type)
print(backend.qubit_properties(1))
print(backend.target["measure"][(0,)])
edge = next(iter(backend.target["cz"]))
print(edge, backend.target["cz"][edge])
```

```text
fake_fez 156 {'family': 'Heron', 'revision': '2'}
QubitProperties(t1=0.0002557051713972407, t2=0.000302790873822133, frequency=None)
InstructionProperties(duration=1.56e-06, error=0.011474609375)
(0, 1) InstructionProperties(duration=8.4e-08, error=0.0101566715843735)
```

156 qubits, Heron family, revision 2. And the last two lines are the answer to
your bet: measuring lasts $1.56\,\mu s$ and the CZ $84\,ns$, about $18.5$ times
less.

The processor **version** has the form major.minor.revision. A circuit compiled
for one version always runs on it; if only the revision changes, it still runs;
if the major or the minor changes, it is no longer guaranteed:

| Changes  | For example                                       |
| -------- | ------------------------------------------------- |
| major    | sample changes, electronics, relocation           |
| minor    | cooldown cycles, removing a gate, flipping a CNOT |
| revision | software, manual calibrations                     |

And `supported_instructions` lists the native instructions: `cz`, `id`, `delay`,
`measure`, `reset`, `rz`, `sx`, `x`, plus `if_else`, `for_loop` and
`switch_case` for flow control.

## Properties that change

Other properties change with each calibration:

- **$T_1$**: how long, on average, a qubit takes to decay from 1 to 0. On Fez,
  qubit 1 has about 256 microseconds.
- **$T_2$**: how long a superposition keeps its phase coherence, measured with a
  Hahn echo.
- **Readout error**: the mean of two probabilities, measuring 0 after preparing
  1, and measuring 1 after preparing 0.
- **Errors and durations of each instruction**: they are in the `Target`.
  Measuring qubit 0 lasts $1.56\,\mu s$ with a $1.1$% error; a CZ lasts $84\,ns$
  with $1$%.
- **Global metrics**: the error per layered gate (EPLG) on a chain of 100
  qubits, the circuits per second and CLOPS, layers per second.

| Property                           | Where                           |
| ---------------------------------- | ------------------------------- |
| $T_1$, $T_2$                       | `backend.qubit_properties(q)`   |
| readout error                      | `properties().readout_error(q)` |
| gate error and duration            | `backend.target["cz"][(a, b)]`  |
| EPLG · CLOPS · circuits per second | processor page                  |
| status and queue                   | `backend.status().pending_jobs` |

**Think.** You compiled a circuit for version 1.3.37 of a QPU. Now the QPU is at
version 1.3.40. Is your circuit still guaranteed?

<details>
<summary>Answer</summary>

Yes: only the revision changed, which does not break compiled circuits. The
minor is still 3 and the major is still 1.

</details>

## Monitoring, calibration and benchmarking

Three processes keep a processor stable:

1. **Monitoring**: roughly every hour, short jobs interleaved with the users'
   jobs check readout parameters, gates and TLS defect activity, and global
   tests such as Bell states.
2. **Calibration**: when something drifts, calibrations of only those qubits or
   gates are launched, throughout the day. A calibration cannot run during a job
   or a session: in long sessions, the machine can lose stability.
3. **Benchmarking**: every day the metrics you see in Qiskit are measured, with
   randomized benchmarking, coherence times, readout and layered fidelity.

Careful: two jobs sent at the same time can run with different calibrations.

## Qubit initialization

Before each shot, the QPU resets the qubits to zero; the `init_qubits` option
controls it. Since the reset is not perfect, there is also a wait between
circuits: the `rep_delay`. On most backends it is 250 microseconds and it can be
changed within `rep_delay_range`:

```python
print(backend.default_rep_delay, backend.rep_delay_range)
```

```text
0.00025 [0.0, 0.0005]
```

```python no-run
sampler.options.execution.rep_delay = 0.0005
sampler.options.execution.init_qubits = True
```

Lowering it reduces the total QPU time, but increases the preparation error. If
you set `rep_delay` to zero and turn off `init_qubits`, the circuits are
chained: each shot starts in the final state of the previous one. And there is
no guarantee about the order in which the circuits of different PUBs run.

**Think.** You want to finish sooner and lower `rep_delay` to the minimum. What
price do you pay?

<details>
<summary>Answer</summary>

More preparation error of the initial state: with less waiting, the reset has
less time to leave the qubit in $|0\rangle$. It affects the preparation, not the
gates.

</details>

## Retired processors

Processors are retired over time:

| QPU            | Qubits | Retired    |
| -------------- | ------ | ---------- |
| ibm_strasbourg | 127    | 2026-04-27 |
| ibm_brussels   | 127    | 2026-04-27 |
| ibm_torino     | 133    | 2026-04-01 |
| ibm_sherbrooke | 127    | 2025-07-31 |

Their fake backends remain available for practice. And your jobs on retired
processors are not lost: `service.job` with the identifier, or `service.jobs`
filtering by backend name, recover them:

```python no-run
job = service.job("<id>")
jobs = service.jobs(backend_name="ibm_sherbrooke")
```

## Your turn

Now you read the properties and choose qubits with them. The first exercise
compares the duration of a measurement with that of a `cz`. The second finds the
qubit with the highest $T_1$. The third finds a chain of coupled qubits with the
lowest total `cz` error.

```exercise
measurement-ratio
best-t1
best-chain
```

## To think about

- For your spin chain, what weighs more when choosing the qubits: the `cz`
  error, the readout error or the $T_1$? Justify.
- Calibration data changes every day. What would you do to make your experiment
  comparable between two days?

## Summary

- Families: Nighthawk (grid, 120 qubits) and Heron (156, heavy hex), with
  revisions r1, r2, r3.
- Static: name, version X.Y.Z, qubits, `processor_type`,
  `supported_instructions`.
- Dynamic: $T_1$, $T_2$, readout and gate errors, EPLG, CLOPS; all in
  `qubit_properties` and `target`.
- Monitoring every hour, calibrations as drift requires and daily benchmarking;
  `rep_delay` trades time for preparation quality.

To go further on your own:

- With `FakeFez`, find the qubit with the highest $T_1$ and the CZ edge with the
  lowest error.
- On the [Compute resources](https://quantum.cloud.ibm.com/computers) page,
  compare the EPLG of a Nighthawk and a Heron.
- Original guides:
  [processor-types](https://quantum.cloud.ibm.com/docs/en/guides/processor-types)
  ·
  [qpu-information](https://quantum.cloud.ibm.com/docs/en/guides/qpu-information)
  ·
  [calibration-jobs](https://quantum.cloud.ibm.com/docs/en/guides/calibration-jobs)
  ·
  [repetition-rate-execution](https://quantum.cloud.ibm.com/docs/en/guides/repetition-rate-execution)
  · [retired-qpus](https://quantum.cloud.ibm.com/docs/en/guides/retired-qpus).
