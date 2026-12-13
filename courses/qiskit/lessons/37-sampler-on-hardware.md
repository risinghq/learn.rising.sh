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

<details>
<summary>Answer</summary>

It fails: `Sampler` has no `resilience_level`. That option belongs to
`Estimator`. In `Sampler` each technique is configured separately.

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

## Your turn

Three exercises with the fake processor: measure what fraction of a five-qubit
GHZ state comes out with a flipped bit, fix the submission of two PUBs with
different numbers of shots, and write the function that computes that fraction
so you can see how it grows with the size of the GHZ state.

```exercise
ghz5-noise
job-per-shots
error-fraction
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
- No `resilience_level`: each technique (DD, twirling, `meas_type`) is turned on
  separately.

To go further on your own:

- Run the 5-qubit GHZ state, turn on
  `sampler.options.twirling.enable_measure = True` and compare the noise
  fraction.
- Original guides:
  [get-started-with-sampler](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-sampler),
  [sampler-input-output](https://quantum.cloud.ibm.com/docs/en/guides/sampler-input-output),
  [sampler-options](https://quantum.cloud.ibm.com/docs/en/guides/sampler-options)
  and
  [sampler-examples](https://quantum.cloud.ibm.com/docs/en/guides/sampler-examples).
