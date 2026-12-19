# Circuit timing

How long each instruction takes on a processor, in what order they overlap, and
when the invisible operations of a dynamic circuit happen: that is timing. You
will ask the service for the real data and interpret it.

You need to know scheduled ISA circuits and `backend.target`, from the earlier
units.

## Why ask the service

`timeline.draw()` draws the timing of a scheduled circuit, and it works well for
static circuits. For dynamic circuits it is not exact. They have implicit
operations, such as broadcasting results or deciding a branch, that Qiskit does
not know about. So the service can return the real schedule it used. This is an
experimental feature, only for `Sampler` jobs. Note that the total circuit time
it returns is not the time used for billing.

## Ask for the data

You turn it on with an experimental `Sampler` option. The raw data arrives in
the metadata of each PUB, under `compilation.scheduler_timing`:

```python no-run
from qiskit_ibm_runtime.executor_sampler import Sampler

sampler = Sampler(backend)
sampler.options.execution.scheduler_timing = True
result = sampler.run([isa_circuit]).result()
timing = result[0].metadata["compilation"]["scheduler_timing"]["timing"]
```

## The raw data

### Before you read it, bet

The circuit has an `rz`, an `sx` and a measurement on the same qubit. The `sx`
lasts 9 `dt` and the measurement 64. How long do you think the `rz` lasts?

<details>
<summary>Result</summary>

Zero. The `rz` is a phase change that the controller computes without a pulse,
so it appears with the type `shift_phase`.

</details>

```text
main,rz_0,Qubit 0,1393,0,shift_phase
main,sx_0,Qubit 0,1393,9,play
main,measure_0,Qubit 0,1402,64,play
main,measure_0,AWGR0_0,1523,325,capture
```

Each line describes one instruction on one channel, with six fields separated by
commas:

| Field       | Example                                     |
| ----------- | ------------------------------------------- |
| branch      | `main` · the then or else branch of an `if` |
| instruction | `sx_0` (the `sx` of qubit 0)                |
| channel     | `Qubit 0` · `AWGR0_0` (readout)             |
| start       | `1393`, in `dt`                             |
| duration    | `9`, in `dt`                                |
| pulse       | `play` · `capture` · `shift_phase`          |

The channel `Qubit x` is the control channel of qubit `x`, and `AWGRx_y` is the
readout waveform generator. The pulse type says what the line does: `play`
applies a control pulse, `capture` records the state and `shift_phase` changes
the phase with no duration. `backend.dt` gives the value of one `dt` in seconds.

## The local equivalent

Without the service, the home-made version of this data is the start times that
scheduling leaves in the ISA circuit. `isa.op_start_times` has one value in `dt`
per instruction, in the order of `isa.data`. The durations come from the
backend's `Target`, in seconds.

```python
from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
backend = GenericBackendV2(5, basis_gates=["cz", "rz", "sx", "x", "measure", "delay"], seed=1)
isa = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap").run(qc)
for inst, start in zip(isa.data, isa.op_start_times):
    if inst.operation.name == "measure":
        q = isa.find_bit(inst.qubits[0]).index
        dur = backend.target["measure"][(q,)].duration
        print(q, start, round(dur / backend.dt))
```

```text
0 5761 3241
1 2537 6465
```

Each measurement shows its physical qubit, its start in `dt` and its duration,
also in `dt`. The order depends on each qubit's schedule. Here qubit 1 starts
earlier and lasts longer.

## What waiting costs

A schedule shows more than the total time. It shows when each qubit waits, and a
qubit that waits in superposition loses its phase at the rate of its T2.

Take a GHZ state of 12 qubits on a line. You can spread the entanglement from
one end or from the middle. Both circuits have 11 `cz`. The scheduler also has
two methods: `asap` starts each gate as soon as it can, and `alap` as late as it
can. For each qubit, count the time between its first gate and its measurement,
and subtract its gates:

```python
from math import exp

from qiskit_ibm_runtime.fake_provider import FakeFez

fez = FakeFez()


def ghz(n, first):
    qc = QuantumCircuit(n)
    qc.h(first)
    for q in range(first, n - 1):
        qc.cx(q, q + 1)
    for q in range(first, 0, -1):
        qc.cx(q, q - 1)
    qc.measure_all()
    return qc


def waits(isa, target):
    first, measured, busy = {}, {}, {}
    for inst, start in zip(isa.data, isa.op_start_times):
        name = inst.operation.name
        if name in ("barrier", "delay"):
            continue
        qubits = tuple(isa.find_bit(q).index for q in inst.qubits)
        for q in qubits:
            first.setdefault(q, start)
            if name == "measure":
                measured[q] = start
            else:
                busy[q] = busy.get(q, 0) + target[name][qubits].duration
    return {q: (measured[q] - first[q]) * target.dt - busy[q] for q in measured}


for first in (0, 5):
    for method in ("asap", "alap"):
        pm = generate_preset_pass_manager(
            1,
            backend=fez,
            scheduling_method=method,
            initial_layout=list(range(12)),
            seed_transpiler=1,
        )
        isa = pm.run(ghz(12, first))
        idle = waits(isa, fez.target)
        kept = 1.0
        for q, seconds in idle.items():
            kept *= exp(-seconds / fez.qubit_properties(q).t2)
        total = isa.estimate_duration(fez.target, unit="s")
        print(
            first,
            method,
            f"{total * 1e6:.2f} µs, {sum(idle.values()) * 1e6:.2f} µs waiting, {1 - kept:.1%}",
        )
```

```text
0 asap 2.77 µs, 12.14 µs waiting, 13.7%
0 alap 2.77 µs, 6.20 µs waiting, 6.5%
5 asap 2.23 µs, 5.66 µs waiting, 6.7%
5 alap 2.23 µs, 2.42 µs waiting, 2.6%
```

The waiting time adds up the 12 qubits. The last column is an estimate of the
phase error: one minus the product of $e^(-t \/ T_2)$ over the qubits. Four
circuits with the same gates go from 13.7 % to 2.6 %.

- `alap` does not change the duration. It moves the first gate of each qubit
  closer to its next gate. Before its first gate a qubit is in $lr(|0
  chevron.r)$, and there it has no phase to lose.
- Starting from the middle shortens the longest chain of gates from 11 `cz`
  to 6. That chain is the **critical path**: the instructions that follow each
  other with no gap and set the duration. A gate that is off the critical path
  can become faster and the circuit lasts the same.

The duration falls only from 2.77 to 2.23 µs, because the measurement takes 1.56
of them in both circuits.

## Visualize the service data

Since 0.43, `draw_circuit_schedule_timing` turns the raw data into an
interactive figure. You can filter channels, hide the readout channels or the
barriers, and save it as HTML.

```python no-run
from qiskit_ibm_runtime.visualization import draw_circuit_schedule_timing

fig = draw_circuit_schedule_timing(
    circuit_schedule=timing,
    included_channels=None,
    filter_readout_channels=False,
    filter_barriers=False,
    width=1000,
)
fig.write_html("scheduler_timing.html")
```

The horizontal axis is time in `dt` and the vertical axis is the channels. Next
to the qubit and readout channels you see the receive channel, an instruction on
all the channels that take part in a communication, and the _Hub_, which
controls the broadcasts. In a dynamic circuit, the Hub is where you see the cost
of deciding.

**Think.** What does this line describe?

```text
main,sx_0,Qubit 0,1393,9,play
```

<details data-kind="written" data-id="hub-line">
<summary>Answer</summary>

On the main branch, the `sx` of qubit 0 uses the control channel `Qubit 0`,
starts at instant 1393, lasts 9 `dt` and is done with a `play` pulse.

- Reads the branch, the instruction and the qubit: main, `sx`, qubit 0.
- Reads the channel and the start: `Qubit 0`, instant 1393.
- Reads the duration of 9 `dt` and the `play` pulse.

</details>

## What goes wrong

**The circuit has no schedule.** Transpiling does not schedule. Without
`scheduling_method`, the start times do not exist:

```python
unscheduled = generate_preset_pass_manager(1, backend=fez).run(ghz(3, 0))
try:
    unscheduled.op_start_times
except AttributeError as error:
    print(str(error).split(".")[0])
```

```text
This circuit is not scheduled
```

**You compare `dt` of two processors.** A `dt` is the clock step of one control
system, not a unit of time:

```python
for name, device in (("generic", backend), ("fez", fez)):
    print(name, f"{device.dt * 1e9:.3f} ns, 1000 dt = {1000 * device.dt * 1e6:.2f} µs")
```

```text
generic 0.222 ns, 1000 dt = 0.22 µs
fez 4.000 ns, 1000 dt = 4.00 µs
```

Convert to seconds before you compare.

**You add up the durations.** The sum of all the durations counts gates that run
at the same time more than once. The duration of a circuit is the end of its
last instruction.

```exercise
read-pulse-lines
finish-in-nanoseconds
isa-schedule
critical-path
```

## To think about

- A qubit waits 1 µs in the middle of your circuit, and no reordering removes
  it. What could you run on that qubit during the wait, and what would it cost?

- The reported time is not the billed time. What is the difference between the
  time your circuit takes on the schedule and the time the QPU is blocked for
  you?
- The Hub channel appears in dynamic circuits. What cost does it make visible
  that a `timeline` drawing does not show?

## Summary

- For dynamic circuits, Qiskit's timing drawing is not exact. The service
  returns the real schedule.
- `Sampler`: `options.execution.scheduler_timing = True`, and the data arrives
  in `metadata["compilation"]["scheduler_timing"]["timing"]`.
- Each line has branch, instruction, channel, start, duration and pulse type.
  Everything is in `dt`, which `backend.dt` converts to seconds.
- Locally, `isa.op_start_times` and the `Target` durations do the same job.
- A qubit that waits after its first gate loses phase. `alap` scheduling and a
  shorter critical path cut the wait without removing a gate.
- `draw_circuit_schedule_timing` draws the interactive figure. The total time is
  not the billed time.

To go further on your own:

- With an account, run a dynamic circuit with `scheduler_timing` and look for
  the Hub channel during the `if` in the figure.
- Original guide:
  [qiskit-runtime-circuit-timing](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-runtime-circuit-timing).
