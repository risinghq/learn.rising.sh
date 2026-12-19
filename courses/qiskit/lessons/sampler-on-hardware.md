# Sampler on hardware

`Sampler` samples the output bits of a circuit. You will run it with
parameterized circuits, read its results and its timing metadata, and control
the shots.

You need to know `Estimator` and the primitive options, from the two previous
lessons.

## Using Sampler

The steps are the same as with `Estimator`, with one difference: the circuit
must have measurements, because what it returns are the measured bits. It
accepts parameterized circuits and also dynamic circuits.

```python no-run
from qiskit.circuit.library import efficient_su2

circuit = efficient_su2(127, entanglement="linear")
circuit.measure_all()
param_values = np.random.rand(circuit.num_parameters)
isa_circuit = generate_preset_pass_manager(optimization_level=1, backend=backend).run(circuit)

sampler = Sampler(mode=backend)
job = sampler.run([(isa_circuit, param_values)])
```

## Inputs and outputs

The `Sampler` PUB is `(circuit, parameters, shots)`. The output is one
`SamplerPubResult` per PUB, with one `BitArray` per classical register. All the
`BitArray` post-processing you saw when simulating works the same way.

On hardware, a five-qubit GHZ state no longer gives only `00000` and `11111`.
Strings appear with a bit flipped by noise.

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

backend = FakeBelemV2()
ghz = QuantumCircuit(5)
ghz.h(0)
for i in range(4):
    ghz.cx(i, i + 1)
ghz.measure_all()
isa = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42).run(
    ghz
)
sampler = Sampler(mode=backend)
sampler.options.simulator.seed_simulator = 5
result = sampler.run([isa]).result()
counts = result[0].data.meas.get_counts()
ideal = counts.get("00000", 0) + counts.get("11111", 0)
total = sum(counts.values())
print(ideal, total, round(1 - ideal / total, 2))
```

```text
3286 4096 0.2
```

Of 4096 shots, 3286 came out perfect: 20% carry noise. In the original guide, a
10-qubit GHZ state on a real QPU with 4096 shots comes out 1680 times as all
zeros and 1467 times as all ones. The rest is spread over many strings with
errors.

`get_bitstrings()` returns each shot as a bit string, in order:

```python
print(result[0].data.meas.get_bitstrings()[:8])
```

```text
['11111', '00000', '00000', '11111', '11111', '01111', '00000', '11111']
```

## Where the 20% goes

The `Target` lists an error for each gate and each readout. Multiply every
chance of success and you get an estimate before you run anything:

```python
import numpy as np

readout = np.prod(
    [1 - backend.target["measure"][(q,)].error for q in isa.layout.final_index_layout()]
)
gates = 1.0
for step in isa.data:
    if step.operation.name in ("cx", "sx"):
        qubits = tuple(isa.find_bit(q).index for q in step.qubits)
        gates *= 1 - backend.target[step.operation.name][qubits].error
print(f"gates {gates:.2f}, readout {readout:.2f}, product {gates * readout:.2f}")
print(f"measured {ideal / total:.2f}")
```

```text
gates 0.90, readout 0.86, product 0.77
measured 0.80
```

The readout costs more than the seven `cx` gates together. The measured value is
a little higher than the product, because the product counts every error as a
lost shot. Some errors do no harm here: a phase flip just before a measurement
does not change the bit.

The failures also have a pattern. Most of the bad strings are one flip away from
a good one:

```python
one_flip = sum(n for bits, n in counts.items() if bits.count("1") in (1, 4))
print(one_flip, "of", total - ideal)
print(counts["00000"], counts["11111"])
```

```text
688 of 810
1736 1550
```

And `00000` beats `11111`, although the ideal circuit gives both the same
chance. A qubit in 1 can decay to 0 before its readout ends. A qubit in 0 has
nowhere to fall.

## How sure is the 20%?

A fraction $p$ from $N$ shots has a standard error of

$$
sigma_p = sqrt((p (1 - p)) / N)
$$

```python
p = ideal / total
for shots in (256, 4096, 65_536):
    print(f"{shots:6d} shots: {p:.3f} ± {np.sqrt(p * (1 - p) / shots):.4f}")
```

```text
   256 shots: 0.802 ± 0.0249
  4096 shots: 0.802 ± 0.0062
 65536 shots: 0.802 ± 0.0016
```

To compare two runs, add their variances. With 4096 shots each, the difference
has an error of about 0.009. An improvement of one point cannot be seen. To see
one point at 3 standard errors you need about 29,000 shots on each side.

## Execution intervals

`Sampler` results on a QPU include timing information: the execution intervals.
They are in the `Executor` metadata, as `chunk_timing`: a list of intervals that
`ChunkTiming` wraps. Each interval has a start, an end and its parts. For each
part, you get the PUB index and how many items ran there.

```python no-run
from qiskit_ibm_runtime.results import ChunkTiming

chunks = job.result().metadata["executor"].chunk_timing
timing = ChunkTiming(chunks)
print(len(timing), timing.start, timing.stop, timing.duration)
for part in timing[0].parts:
    print(part.idx_item, part.size)
timing.draw()
```

`timing.draw()` draws the intervals on a chart. They can overlap, not because
the QPU does two things at once, but because of concurrent classical processing.
In local mode the list is empty. In a real job it holds the QPU times.

## The shots

### Before you run, bet

A `Sampler` with `default_shots = 500` in the options, but `shots=128` in the
call to `run`. How many shots does each PUB get?

<details>
<summary>Result</summary>

128, in both. The `run` argument takes priority over the options.

</details>

```python
sampler.options.default_shots = 500
result = sampler.run([isa, isa], shots=128).result()
print([pub.data.meas.num_shots for pub in result])
```

```text
[128, 128]
```

The precedence is like the one for precision in `Estimator`:

| Priority | Where                                                      |
| -------- | ---------------------------------------------------------- |
| 1        | inside the PUB                                             |
| 2        | `run(..., shots=)`                                         |
| 3        | twirling: `num_randomizations` × `shots_per_randomization` |
| 4        | `options.default_shots`                                    |

Since 0.50, all the PUBs of one job must have the same number of shots. If you
mix them, for example 64 and 128 in the same call, the job fails with "All pubs
must have the same number of shots". Use one job per number.

## The Sampler options

They are like the `Estimator` options, but without `resilience_level`. In
`Sampler` you turn each technique on or off separately.

| Option                 | Values                                               |
| ---------------------- | ---------------------------------------------------- |
| `dynamical_decoupling` | `enable` · `sequence_type`: XX, XpXm, XY4            |
| `twirling`             | `enable_gates` · `enable_measure` (false by default) |
| `execution.meas_type`  | `classified` · `kerneled` · `avg_kerneled`           |
| `max_execution_time`   | 1 – 10,800 s                                         |

`meas_type` changes what the measurement returns: `classified` gives bits. The
other two give the analog measurement data. There are two incompatibilities of
its own: dynamical decoupling does not combine with gate twirling, and
measurement twirling does not work with the `store` instruction.

**Think.** What does `sampler.options.resilience_level = 1` do?

<details data-kind="written" data-id="sampler-resilience">
<summary>Answer</summary>

It fails: `Sampler` has no `resilience_level`. That option belongs to
`Estimator`. In `Sampler` each technique is configured separately.

- Says it fails.
- Says `resilience_level` belongs to `Estimator`.
- Says `Sampler` sets each technique on its own.

</details>

## The usual patterns

One circuit, several, one parameterized circuit with several sets of values, and
two jobs inside a batch, which closes by itself when it leaves the `with`:

```python
job = sampler.run([isa])  # one
job = sampler.run([isa, isa])  # several

from qiskit_ibm_runtime import Batch

with Batch(backend=backend) as batch:  # batch
    sampler = Sampler(mode=batch)
    job = sampler.run([isa])
    other_job = sampler.run([isa])
```

## What goes wrong

**Believing one comparison.** Does measurement twirling lower the noise? Run the
GHZ state with and without it, with two different seeds:

```python
def good_fraction(twirl, seed):
    sampler = Sampler(mode=backend)
    sampler.options.twirling.enable_measure = twirl
    sampler.options.simulator.seed_simulator = seed
    counts = sampler.run([isa], shots=4096).result()[0].data.meas.get_counts()
    return (counts["00000"] + counts["11111"]) / 4096


for seed in (1, 5):
    print(f"off {good_fraction(False, seed):.3f}, on {good_fraction(True, seed):.3f}")
```

```text
off 0.783, on 0.802
off 0.802, on 0.800
```

The first line looks like a gain of two points, 2.2 standard errors. The second
line shows none. Averaged over six seeds of 8192 shots, the two fractions are
0.797 and 0.796. Twirling does not remove readout errors. It evens them out
between 0 and 1, so that a later step can correct them. `Sampler` has no such
step.

**Looking for `meas` in every result.** `measure_all()` creates a register with
that name. If you declare your own bits, the data carries your name:

```python
own = QuantumCircuit(2, 2)
own.h(0)
own.measure([0, 1], [0, 1])
own_isa = generate_preset_pass_manager(backend=backend, optimization_level=1).run(own)
print(list(Sampler(mode=backend).run([own_isa]).result()[0].data.keys()))
```

```text
['c']
```

**Forgetting the measurements.** In local mode, a circuit with no classical
register runs, prints a warning and returns an empty result. Check
`isa.count_ops()` for `measure` before you spend a job.

```exercise
ghz5-noise
job-per-shots
error-fraction
compare-fractions
```

## To think about

- A noisy count is also a result. What fraction of faulty shots would you accept
  in your project, and how would you measure it?
- In a batch, all the PUBs of a job share the shots. Why do you think the
  service requires that rule?

## Summary

- `Sampler(mode=…)` and PUB `(circuit with measurements, parameters, shots)`.
- It returns one `BitArray` per register. `get_counts()` and `get_bitstrings()`
  read the `meas` register.
- `chunk_timing` in the metadata holds the QPU execution intervals.
- Shots: PUB > `run()` > twirling > `default_shots`. In 0.50 all the PUBs of a
  job carry the same number.
- The product of the successes in the `Target` predicts the good fraction. Its
  standard error is $sqrt(p (1 - p) \/ N)$.
- No `resilience_level`: each technique (DD, twirling, `meas_type`) is turned on
  separately.

To go further on your own:

- Transpile the GHZ state with ten different `seed_transpiler` values, predict
  the good fraction of each one and check whether the best prediction wins.
- Original guides:
  [get-started-with-sampler](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-sampler),
  [sampler-input-output](https://quantum.cloud.ibm.com/docs/en/guides/sampler-input-output),
  [sampler-options](https://quantum.cloud.ibm.com/docs/en/guides/sampler-options)
  and
  [sampler-examples](https://quantum.cloud.ibm.com/docs/en/guides/sampler-examples).
