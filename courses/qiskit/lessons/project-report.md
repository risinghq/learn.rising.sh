# Project: the final report

This lesson closes the spin chain project. You shorten the chain with observable
backpropagation, move the experiment to the client-side primitives and write a
report anyone can reproduce.

You need the addons lesson, the executor lesson and the earlier projects.

## A shorter chain

Your chain is the circuit OBP was made for: a deep Trotter evolution and one
observable, the magnetization

$$
M ( t ) = 1/N sum_i chevron.l Z_i chevron.r
$$

Each absorbed layer leaves the circuit shallower and the observable longer, so
you absorb only while both stay in bounds. Here the bounds are at most 100 Pauli
terms and a transpiled depth of at most 75% of the full chain. The fourth unit's
depth budget then fits more time steps.

**Think.** `backpropagate` returns the layers it could not absorb within the
budget. What happens to the expectation value if you drop them?

<details data-kind="written" data-id="dropped-layers">
<summary>Answer</summary>

It changes. Those layers still act on the state, so they go back at the end of
the short circuit. Only absorbed layers can leave it.

- Says the expectation value changes.
- Says the returned layers still act on the state.
- Says only absorbed layers can leave the circuit.

</details>

## A reusable module

The client-side `Estimator` and `Sampler`, imported from
`qiskit_ibm_runtime.executor_estimator` and
`qiskit_ibm_runtime.executor_sampler`, run the same code against a fake backend
or a real one. Put the chain, the observable and the measurement in plain
functions of one module. The report, the tests and a QPU run then share one
implementation.

The `Sampler` returns counts, not expectation values. Each bit gives one spin
its $plus.minus 1$: `0` counts $+ 1$ and `1` counts $- 1$, and qubit 0 is the
rightmost bit of each string.

## The report

A reproducible result states:

- its parameters: `n`, `J`, `h`, `T`, the steps, the shots and the seed;
- its numbers: a table of the exact curve, the Trotter curve and the Trotter
  curve with noise at each instant;
- the software that produced them: the Qiskit and runtime versions;
- what to cite: Qiskit, and the processor when one ran the job.

With the same seeds, anyone gets the same numbers. That makes the report
reproducible. It does not make the numbers right.

### How many digits to trust

Run a four-spin chain to $t = 1$ with the noise of `FakeManilaV2`. One run of
1024 shots gives a mean and its standard error, the spread of the shots divided
by the square root of their number. Then repeat the run with 20 seeds and see
how far the mean really moves:

```python
import statistics
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

n, shots = 4, 1024
chain = QuantumCircuit(n)
for _ in range(4):
    for i in range(n - 1):
        chain.rzz(0.5, i, i + 1)
    for i in range(n):
        chain.rx(0.25, i)
M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)

backend = FakeManilaV2()
simulator = AerSimulator.from_backend(backend)
pm = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1)
isa = pm.run(chain.measure_all(inplace=False))


def samples(seed):
    counts = simulator.run(isa, shots=shots, seed_simulator=seed).result().get_counts()
    return [1 - 2 * bits.count("1") / n for bits, times in counts.items() for _ in range(times)]


one = samples(1)
means = [statistics.mean(samples(seed)) for seed in range(1, 21)]
print(f"no noise:  {Statevector(chain).expectation_value(M).real:.4f}")
print(
    f"one run:   {statistics.mean(one):.4f}, standard error {statistics.stdev(one) / shots**0.5:.4f}"
)
print(f"20 seeds:  {statistics.mean(means):.4f}, spread {statistics.stdev(means):.4f}")
```

```text
no noise:  0.7605
one run:   0.6470, standard error 0.0127
20 seeds:  0.6517, spread 0.0120
```

The standard error of one run, 0.0127, predicts the spread between runs, 0.0120.
You do not need the 20 runs to know it. It also says how to write the number:
$0.647 plus.minus 0.013$. The fourth decimal is noise.

Now compare with the value without noise. The gap is 0.11, nine standard errors.
Shots cannot close it: four times the shots halve the error bar and leave the
gap. A report needs both numbers, because the error bar covers only the shots.

## What goes wrong

- **One seed becomes the result.** A fixed seed always gives 0.6470, and another
  one gives another value. Report the error bar next to the mean, not the seed
  alone.
- **The error bar stands for all the error.** $0.647 plus.minus 0.013$ excludes
  the right answer, 0.7605. State the reference you compare with and the gap.
- **The bits are read backwards and nothing fails.** The average magnetization
  is the same in either order, so it cannot catch the mistake. Test the module
  with a single spin of an asymmetric state, such as an `x` on qubit 0.
- **The table outlives the code.** Numbers copied by hand stay when you change a
  parameter. Generate the table and the parameters line from the same call.

```exercise
absorb-layers
client-estimator
magnetization-from-counts
value-with-error
write-report
```

## To think about

- Which mistakes in your module would a noiseless simulator catch before you
  spend QPU time, and which show up only with a fake backend?
- Your report fixes the seeds. Which numbers would still change if someone ran
  it on a real QPU next month, and how would you report that spread?

## Summary

- OBP shortens the circuit by growing the observable, within a term limit.
- Layers that `backpropagate` cannot absorb stay in the circuit.
- A module with plain functions lets the report, the tests and a QPU run share
  one implementation.
- The client-side `Estimator` and `Sampler` run the same code on a fake or a
  real backend.
- A reproducible report lists parameters, results, versions and citations, and
  fixes every seed.
- The standard error of one run predicts the spread between runs and sets the
  decimals. It does not include the bias of the noise.

This closes the course project.
