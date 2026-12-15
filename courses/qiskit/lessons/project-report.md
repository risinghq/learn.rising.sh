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

<details>
<summary>Answer</summary>

It changes. Those layers still act on the state, so they go back at the end of
the short circuit. Only absorbed layers can leave it.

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

With the same seeds, anyone gets the same numbers.

```exercise
absorb-layers
client-estimator
magnetization-from-counts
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

This closes the course project.
