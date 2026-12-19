# Executor: the low-level primitive

`Executor` samples output registers, like `Sampler`, but with no built-in error
suppression or mitigation. It is part of the directed execution model: you
express the intent and `Executor` follows it to the letter.

You need to know `Sampler` and the annotated boxes of the directed model, from
the options lesson. The samplex needs the `samplomatic` package. `Executor` is
in beta and has no base class in Qiskit yet.

## The quantum program

The input of `Executor` is not a list of PUBs. It is a `QuantumProgram`: a list
of tasks with a single number of shots for the whole program. If you need
another number of shots, that is another program, another job.

A `CircuitItem` is a circuit with its parameter values. It runs as it is, with
no randomization:

```python
import numpy as np
from qiskit.circuit import QuantumCircuit, Parameter
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Executor
from qiskit_ibm_runtime.quantum_program import QuantumProgram
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
circuit = QuantumCircuit(3)
circuit.h(0)
circuit.cx(0, 1)
circuit.cx(1, 2)
circuit.rz(Parameter("theta"), 0)
circuit.rz(Parameter("phi"), 1)
circuit.measure_all()
pm = generate_preset_pass_manager(backend=backend, optimization_level=0)

program = QuantumProgram(shots=1024)
program.append_circuit_item(pm.run(circuit), circuit_arguments=np.random.rand(10, 2))
```

A `SamplexItem` carries a template circuit, a samplex that generates the random
parameters on the server (for example for twirling) and the samplex arguments.
You build it in two steps: `generate_boxing_pass_manager` groups the two-qubit
gates and the measurements into annotated boxes, and `build` returns the
template and the samplex.

```python
from samplomatic import build
from samplomatic.transpiler import generate_boxing_pass_manager

pm.post_scheduling = generate_boxing_pass_manager(enable_gates=True, enable_measures=True)
template, samplex = build(pm.run(circuit))
program.append_samplex_item(
    template,
    samplex=samplex,
    samplex_arguments={"parameter_values": np.random.rand(10, 2)},
    shape=(28, 10),
)
```

The template is an equivalent circuit with the one-qubit gates turned into
parameterized ones. The samplex knows how to generate the random values.
`shape=(28, 10)` asks for twenty-eight randomizations of each of the ten sets of
parameters.

### Before you see the shape, bet

The `CircuitItem` carries ten sets of two parameters, the program uses 1024
shots and the circuit measures three bits. What shape does the array
`result[0]["meas"]` have?

<details>
<summary>Result</summary>

`(10, 1024, 3)`: ten configurations, 1024 shots and three bits. The sweep axes
come first. The last ones are always shots by bits.

</details>

```python
result = Executor(mode=backend).run(program).result()
print(result[0]["meas"].shape)
print(result[1]["meas"].shape, result[1]["measurement_flips.meas"].shape)
```

```text
(10, 1024, 3)
(28, 10, 1024, 3) (28, 10, 1, 3)
```

## The results

The output is a `QuantumProgramResult`, with one entry per task, in the same
order. Each entry is a dictionary with the register name as key and a NumPy
array of booleans as value.

For the `SamplexItem`: 28 randomizations by 10 configurations by 1024 shots by 3
bits. And `measurement_flips.meas` holds the bit flips that measurement twirling
introduced, one per randomization. You undo them with a classical XOR.
`Executor` corrects nothing for you.

```python
unflipped = result[1]["meas"] ^ result[1]["measurement_flips.meas"]
```

## Intrinsic and extrinsic axes

`Executor` also uses broadcasting, but it tells two kinds of axes apart. The
intrinsic ones, on the right, are set by the data type: for two parameters the
intrinsic shape is `(2,)`. For a scalar like a noise factor it is `()`. The
extrinsic ones, on the left, are your sweeps. Only they are combined.

| Input              | Full shape      | Extrinsic | Intrinsic |
| ------------------ | --------------- | --------- | --------- |
| `parameter_values` | (4, 1, 2)       | (4, 1)    | (2,)      |
| `noise_scale`      | (3,)            | (3,)      | ()        |
| combined           | ·               | (4, 3)    | ·         |
| `meas` output      | (4, 3, 1024, 4) | (4, 3)    | (1024, 4) |

Each configuration gets all the shots. They are not split.

## The `shape` parameter

`shape` adds randomization axes. If you leave it out, there is one run per
configuration: randomized, but only one, with no benefit from averaging. Turning
on twirling is not enough. You must ask for several randomizations. The rule:
`shape` must be obtainable by broadcasting the input shapes, aligned on the
right.

| Extrinsic input | `shape`    | Result                                     |
| --------------- | ---------- | ------------------------------------------ |
| (10,)           | (10,)      | 10 configurations · 1 randomization        |
| (10,)           | (5, 10)    | 10 configurations · 5 randomizations       |
| (10,)           | (2, 3, 10) | 10 · 2×3 = 6 randomizations                |
| (4, 3)          | (2, 1, 3)  | 12 configurations · 2 (the 1 expands to 4) |

**Think.** `parameter_values` with shape `(10, 2)` for two parameters,
`shape=(2, 14, 10)`, 1024 shots and a register of four bits. What shape is the
output?

<details data-kind="written" data-id="output-shape">
<summary>Answer</summary>

`(2, 14, 10, 1024, 4)`: the extrinsic axes `(2, 14, 10)` combine the `shape`
with the sweep of ten configurations, and the intrinsic ones are 1024 shots by
four bits.

- Gives the shape `(2, 14, 10, 1024, 4)`.
- Puts the extrinsic axes `(2, 14, 10)` first.
- Ends with the intrinsic axes: 1024 shots, then four bits.

</details>

## How many randomizations?

Suppose that each `cx` also turns the state by a small angle of 0.1, always in
the same direction. One gate gives an error probability of $sin^2(0.05) =
0.0025$. After 20 gates the angles have added up:

```python
gates, angle = 20, 0.1
print(f"{np.sin(gates * angle / 2) ** 2:.3f}")
```

```text
0.708
```

The random Paulis of the twirling flip the sign of each turn at random. The
angles now mostly cancel. Each randomization is a different random walk, so each
one has its own error:

```python
rng = np.random.default_rng(0)
signs = rng.choice([-1, 1], size=(10_000, gates))
errors = np.sin(signs.sum(axis=1) * angle / 2) ** 2
print("five of them:", errors[:5].round(3))
print(f"mean {errors.mean():.3f}, spread {errors.std():.3f}")
```

```text
five of them: [0.152 0.01  0.01  0.039 0.   ]
mean 0.047, spread 0.062
```

The mean is 20 times 0.0025, a little less: the errors add as probabilities and
no longer as angles. But the spread is larger than the mean. One randomization
tells you almost nothing, however many shots you give it. Take a fixed budget of
4096 shots and split it:

```python
for randomizations in (1, 16, 64, 1024):
    shots = 4096 // randomizations
    walks = rng.choice([-1, 1], size=(1000, randomizations, gates)).sum(axis=2)
    ones = rng.binomial(shots, np.sin(walks * angle / 2) ** 2)
    estimates = ones.mean(axis=1) / shots
    print(f"{randomizations:5d} x {shots:4d}: {estimates.mean():.3f} ± {estimates.std():.3f}")
```

```text
    1 x 4096: 0.048 ± 0.067
   16 x  256: 0.047 ± 0.016
   64 x   64: 0.048 ± 0.008
 1024 x    4: 0.048 ± 0.004
```

The variance has two parts. With $R$ randomizations of $S$ shots,

$$
sigma^2 = sigma_"between"^2 / R + (p (1 - p)) / (R S)
$$

The second part depends only on the total. The first part depends only on $R$.
So for the same total, more randomizations are always better in precision. The
limit is time: each randomization is another set of parameters to load. Between
32 and 128 randomizations, with the shots split among them, is a good start.

## Example: PEC with Executor

The advanced example in the guide does probabilistic error cancellation on a
ten-qubit mirror circuit: the circuit followed by its inverse, which ideally
returns everything to zero. It makes two versions with boxes (one with twirling
only, the other also with noise injection). `NoiseLearnerV3` learns the noise of
the boxes, and `Executor` runs nine hundred randomizations with noise factors of
−1 for PEC. The result: with twirling only, the expectation values of $Z$ are
around 0.7. With PEC, they are 0.98. The ideal is 1.

## Migrate from Sampler to Executor?

Yes, if you run utility-scale experiments and need fine, reproducible control of
twirling, of noise learning and injection, or of basis changes. Also yes if you
need something only `Executor` offers. No, if you want a simple interface that
handles the errors for you. `Executor` is in beta, and the migration guide
covers `Sampler`, not `Estimator`.

| Concept           | `Sampler`                          | `Executor`                                       |
| ----------------- | ---------------------------------- | ------------------------------------------------ |
| Input             | list of PUBs                       | `QuantumProgram`                                 |
| Parameters        | `(circ, params, shots)`            | `append_circuit_item(circ, circuit_arguments=…)` |
| Twirling          | `options.twirling`                 | annotated boxes + `append_samplex_item`          |
| Shots             | per PUB or `run`                   | `QuantumProgram(shots=…)`                        |
| Data              | `result[0].data.meas` (`BitArray`) | `result[0]["meas"]` (`np.ndarray`)               |
| Measurement twirl | undone by itself                   | XOR with `measurement_flips.meas`                |

## The Executor options

There are very few, because almost all the intent lives in the samplex. Only
three groups: `environment`, `execution` and `experimental`. What changes the
shape of the results, like the shots or `meas_level`, is set in the
`QuantumProgram`, not in the options. Since 0.48, `meas_level="both"` asks for
classified and analog measurements at once.

```python
from qiskit_ibm_runtime.options_models import ExecutorOptions

options = ExecutorOptions(environment={"log_level": "INFO"}, execution={"init_qubits": True})
executor = Executor(mode=backend, options=options)
program = QuantumProgram(shots=1024, meas_level="both")
```

**Think.** You run a `SamplexItem` with measurement twirling and compute the
counts straight from `result[0]["meas"]`. What is missing?

<details data-kind="written" data-id="undo-flips">
<summary>Answer</summary>

Undoing the flips. The bits come with the twirling flips applied. You must XOR
with `result[0]["measurement_flips.meas"]` before you count.

- Says the measurement flips must be undone.
- Names the operation: XOR with `measurement_flips.meas`.
- Says this happens before counting.

</details>

## What goes wrong

**Counting before the XOR.** Nothing fails. The array has the right shape and
type. Only the physics is wrong:

```python
def ghz_fraction(bits):
    return (bits.all(axis=-1) | ~bits.any(axis=-1)).mean()


print(ghz_fraction(result[1]["meas"]) < 0.5, ghz_fraction(unflipped) > 0.75)
```

```text
True True
```

In one run the two fractions were 0.24 and 0.84. With random flips, each
randomization gives either a good fraction or almost zero. If a result of
`Executor` looks like noise, check the flips first.

**Multiplying the shots.** `shots` is the number for each configuration and each
randomization. The program above looks like 1024 shots:

```python
print(result[1]["meas"].size // 3)
```

```text
286720
```

When you add randomizations, divide the shots by the same number.

**Putting the randomizations on the right.** The new axes go on the left of the
sweep. The other order does not match the ten sets of parameters:

```python
wrong = QuantumProgram(shots=16)
try:
    wrong.append_samplex_item(
        template,
        samplex=samplex,
        samplex_arguments={"parameter_values": np.random.rand(10, 2)},
        shape=(10, 28),
    )
except ValueError as error:
    print(type(error).__name__)
```

```text
ValueError
```

With `shape=(10, 10)` there is no error, whichever axis you meant. Name the axes
in your code before you average over one.

```exercise
circuit-item-arguments
more-randomizations
undo-flips
randomization-error
```

## To think about

- `Executor` does not decide for you: whatever is corrected, you correct. What
  advantage does that give over `Sampler` in a reproducible experiment?
- Twirling turned an error of 0.71 into one of 0.05. With a single gate the two
  errors are equal. Why does the gain grow with the depth?

## Summary

- `QuantumProgram(shots=…)` gathers `CircuitItem` and `SamplexItem`, with a
  single number of shots.
- Annotated boxes (`generate_boxing_pass_manager`) → `build()` → template +
  samplex.
- Shapes combine extrinsic axes (sweeps, randomizations) and intrinsic ones
  (shots, bits).
- Twirling makes coherent errors add as probabilities. For a fixed number of
  shots, spread them over many randomizations.
- The results are NumPy arrays that you post-process yourself, including undoing
  the twirling with an XOR.

To go further on your own:

- Run the program of the lesson locally and compute, after the XOR, the fraction
  of shots in `000` or `111`.
- Use `samplex.sample(...)` to generate three randomizations and check with
  `Operator` that they are equivalent to the original circuit.
- Original guides:
  [get-started-with-executor](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-executor),
  [executor-input-output](https://quantum.cloud.ibm.com/docs/en/guides/executor-input-output),
  [executor-broadcasting](https://quantum.cloud.ibm.com/docs/en/guides/executor-broadcasting),
  [executor-options](https://quantum.cloud.ibm.com/docs/en/guides/executor-options),
  [executor-examples](https://quantum.cloud.ibm.com/docs/en/guides/executor-examples)
  and
  [migrate-from-sampler-to-executor](https://quantum.cloud.ibm.com/docs/en/guides/migrate-from-sampler-to-executor).
