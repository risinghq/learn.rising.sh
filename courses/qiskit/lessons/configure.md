# Configuring noise in Estimator and Sampler

The primitives' options let you choose a trade-off between cost and bias
reduction. In `Estimator`, `resilience_level` sums up a bundle of techniques.
These levels are still in beta: the overhead and the quality vary by circuit,
and there is no guarantee that each technique is applied in every case. A level
describes a strategy; it does not guarantee an exact improvement.

You need to know what TREX, ZNE and twirling correct, from the previous lessons.

## The `resilience_level` levels

| Level | Method                              |
| ----- | ----------------------------------- |
| 0     | no mitigation                       |
| 1     | TREX · readout mitigation (default) |
| 2     | TREX + ZNE + gate twirling          |

### Place a bet before reading the level

You create an `Estimator` and touch no option. What `resilience_level` will it
have?

1. 0: no mitigation.
2. 1: TREX.
3. 2: TREX + ZNE + twirling.

Options are validated locally, with no account: with a fake backend you can read
them from the object itself.

```python
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
estimator = Estimator(backend)
print(estimator.options.resilience_level)
print("measure_mitigation:", estimator.options.resilience.measure_mitigation)
```

```text
1
measure_mitigation: None
```

<details>
<summary>Result</summary>

It was option 2: level 1 is the default. An `Estimator` with no options already
mitigates readout error. `measure_mitigation` is `None`, which means "let the
level decide". Level 2 usually takes more sampling than level 1, and the name
_resilience_ does not mean the result is immune to noise.

</details>

## Choosing a level

The client-side `Estimator` is imported from `executor_estimator`, connects to
the backend and takes `resilience_level` in its options. This block needs
credentials and a real backend to submit the job:

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime.executor_estimator import Estimator

backend = QiskitRuntimeService().least_busy(operational=True, simulator=False)
estimator = Estimator(backend, options={"resilience_level": 2})
job = estimator.run(pubs)
result = job.result()
```

## Individual settings

You can turn on a specific option without relying only on the level: TREX is
configured with `measure_mitigation` and ZNE with `zne_mitigation`. The options
you write are added to the level's base bundle and can replace its values.

```python
estimator = Estimator(backend)
estimator.options.resilience.measure_mitigation = True
estimator.options.resilience.zne_mitigation = True
estimator.options.resilience.zne.noise_factors = (1, 3, 5)
print(estimator.options.resilience.zne.noise_factors)
```

```text
(1.0, 3.0, 5.0)
```

Not every combination is compatible with every circuit: the compatibility table
is part of the configuration, not a footnote. The available techniques depend on
the gates and measurements of the circuit.

## What each level costs

You ask for a precision, and the `Estimator` turns it into shots: precision $p$
needs $1 \/ p^2$ of them. The default, $1 \/ 64$, gives 4096. Halving $p$
multiplies the shots by four.

The level then multiplies that number. `prepare` is the internal step that turns
your PUBs into the program the backend receives, so you can count the shots
without submitting anything:

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit_ibm_runtime.executor_estimator.prepare import prepare

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
pub = (bell, SparsePauliOp("ZZ"))

for level in (0, 1, 2):
    options = Estimator(backend, options={"resilience_level": level}).options
    program, _ = prepare([pub], options, 1 / 64)
    runs = [item.size() for item in program.items]
    print(level, program.shots, runs, program.shots * sum(runs))
```

```text
0 4096 [1] 4096
1 128 [32, 32] 8192
2 128 [32, 32, 32, 32] 16384
```

Each row shows the shots per run, the runs in each item, and the total:

- **Level 0** runs your circuit once, with 4096 shots.
- **Level 1** splits the 4096 shots into 32 random twirls of 128. TREX adds a
  second item of the same size, to calibrate the readout. The bill doubles.
- **Level 2** repeats your circuit at noise factors 1, 3 and 5, plus the
  calibration. The bill is four times level 0, and the folded circuits are also
  longer.

The calibration is shared by the circuits of a job, so its relative cost drops
when you send several PUBs together.

### What you get for it

A deeper circuit shows the difference. This one has nine CNOTs, and without
noise $Z Z$ is exactly 1:

```python
from qiskit.transpiler import generate_preset_pass_manager

chain = QuantumCircuit(2)
chain.h(0)
chain.cx(0, 1)
for _ in range(4):
    chain.barrier()
    chain.cx(0, 1)
    chain.barrier()
    chain.cx(0, 1)
isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(chain)
isa_pub = (isa, SparsePauliOp("ZZ").apply_layout(isa.layout))

for level in (0, 1, 2):
    options = {"resilience_level": level, "simulator": {"seed_simulator": 7}}
    data = Estimator(backend, options=options).run([isa_pub]).result()[0].data
    print(f"level {level}: {data.evs:.3f} ± {data.stds:.3f}")
```

```text
level 0: 0.807 ± 0.009
level 1: 0.918 ± 0.010
level 2: 0.992 ± 0.001
```

Level 1 removes the readout error, and what is left is the error of the gates.
Level 2 removes most of that too. The barriers matter: without them the
transpiler cancels each pair of CNOTs, and you measure a circuit with one.

## Sampler favors suppression

`Sampler` returns samples, so its noise-management options are different. The
documentation presents dynamical decoupling and gate twirling for `Sampler`;
TREX and ZNE apply to `Estimator` expectation values. Do not pick an `Estimator`
level to correct a `Sampler` distribution.

| `Sampler`          | `Estimator`                                  |
| ------------------ | -------------------------------------------- |
| DD + gate twirling | DD + twirling + expectation value mitigation |

```python
from qiskit_ibm_runtime.executor_sampler import Sampler

sampler = Sampler(backend)
sampler.options.dynamical_decoupling.enable = True
sampler.options.dynamical_decoupling.sequence_type = "XpXm"
sampler.options.twirling.enable_gates = True
print("dd:", sampler.options.dynamical_decoupling.sequence_type)
print("twirling:", sampler.options.twirling.enable_gates)
```

```text
dd: XpXm
twirling: True
```

The options are written the same way with a real backend or a fake one; only the
real backend requires credentials.

**Think.** You want to reduce the readout bias of a $Z$ expectation value
measured with `Estimator`. What configuration would you use?

<details data-kind="written" data-id="readout-bias">
<summary>Answer</summary>

`Estimator` with TREX. `Sampler` does not use the resilience levels of
`Estimator`, and ZNE is an expectation value technique, not a `Sampler` one.

- Use `Estimator` with TREX.
- `Sampler` does not use the resilience levels of `Estimator`.

</details>

**Think.** You set a base level and also turn on an individual option. Can that
option change the level's base value?

<details data-kind="written" data-id="option-over-level">
<summary>Answer</summary>

Yes: explicit options are applied on top of the level's base configuration and
can replace its values, with any compatible level.

- Yes, it can change the base value.
- Explicit options are applied on top of the level's base configuration.

</details>

## What goes wrong

**Trusting the ± of level 2.** The last run above claims $0.992 ± 0.001$. We
repeated the nine-CNOT circuit with 30 simulator seeds and compared the error
bar with how much the results really moved:

| Level | Mean  | Real spread | Mean reported error |
| ----- | ----- | ----------- | ------------------- |
| 0     | 0.811 | 0.009       | 0.009               |
| 1     | 0.912 | 0.011       | 0.010               |
| 2     | 0.999 | 0.016       | 0.014               |

At levels 0 and 1 the bar is honest about the spread, though it says nothing
about the bias. At level 2 the average looks fine, but a single bar can be
anything from 0.0003 to 0.04: it comes from fitting three points. In 10 of the
30 runs it was less than half the real spread. Repeat the job before you quote a
mitigated error bar.

**Turning off something the level needs.** TREX works by twirling the
measurement. If you disable that twirl and leave TREX on, the `Estimator` turns
it back on and only warns you:

```python
import warnings

estimator = Estimator(backend)
estimator.options.twirling.enable_measure = False
with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    estimator.run([isa_pub]).result()
for message in caught:
    if "enable_measure" in str(message.message):
        print(str(message.message).split(",")[0])
```

```text
twirling.enable_measure=False was explicitly set
```

To measure without the twirl, set `measure_mitigation = False` as well.

**Finding the conflict only when you run.** A misspelled option or a noise
factor below 1 fails as soon as you assign it. A pair of techniques that cannot
work together does not:

```python
estimator = Estimator(backend)
estimator.options.resilience.pec_mitigation = True
estimator.options.resilience.zne_mitigation = True
print("assigned")
try:
    estimator.run([isa_pub])
except Exception as error:
    print(type(error).__name__)
```

```text
assigned
IBMInputValueError
```

Run the same options on a fake backend first. The check is the same, and it
costs no queue time.

```exercise
default-options
trex-and-zne
level-shots
prepare-primitive
```

## To think about

- You have a budget of 16384 shots. You can spend it on level 2 at the default
  precision, or on level 0 at half the precision value. Which one would you
  choose for a circuit with one CNOT, and which for one with nine?

- The default level already applies TREX without you asking. What advantage and
  what risk come from a mitigation being on by default?
- For your Ising chain, would you start with level 1, level 2 or individual
  options? What would you measure to decide?

## Summary

- `Estimator` offers levels 0, 1 and 2; 1 is the default and 2 adds ZNE and
  twirling.
- For one circuit, level 1 doubles the shots of level 0 and level 2 multiplies
  them by four.
- Mitigation lowers the bias, but the error bar of one level 2 run can be far
  too small.
- You can set individual techniques, respecting the compatibilities; explicit
  options apply on top of the level.
- `Sampler` focuses on dynamical decoupling and twirling; it does not offer the
  expectation value mitigation of `Estimator`.
- The levels are in beta: compare quality, overhead and the real circuit.

To go further on your own:

- On a small circuit, try level 0 first and then TREX; record the expectation
  value, the number of shots and the run time.
- Original guides:
  [estimator-noise-management](https://quantum.cloud.ibm.com/docs/en/guides/estimator-noise-management),
  [sampler-noise-management](https://quantum.cloud.ibm.com/docs/en/guides/sampler-noise-management).
