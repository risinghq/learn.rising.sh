# Your project: the final report

You close the spin chain project in two milestones. First you package the
experiment as a module that runs on the client-side primitives. Then you use
that module to write a report anyone can reproduce.

You need the executor lesson and the earlier milestones. Each practice
recomputes what it needs, so a milestone you skipped does not block you.

## Milestone 9: a reusable module

Milestone 9 moves the spin chain to the client-side primitives: `Estimator` for
the magnetization and `Sampler` for the counts, imported from
`qiskit_ibm_runtime.executor_estimator` and
`qiskit_ibm_runtime.executor_sampler`. You package the experiment as an
importable `ising.py` module, so the report can reuse it.

These exercises write the ideal reference curve, measure with the client-side
`Estimator` on `FakeManilaV2`, and compute the magnetization from the `Sampler`
counts.

```exercise
milestone9-reference
milestone9-estimator
milestone9-counts
```

## Milestone 10: the report

A reproducible result states its parameters, its numbers, the software that
produced them and what to cite. The quantity is the average magnetization:

$$M(t) = \frac{1}{N}\sum_i \langle Z_i \rangle$$

You recompute the exact curve, the Trotter steps and the simulation with the
noise of a fake backend. You choose how many steps to use, balancing the error
against the depth of the transpiled circuit. Then you write the report:
parameters, a results table, software versions and the citation of Qiskit and of
the QPU. With the same seeds, anyone gets the same numbers.

```exercise
milestone10-reference
milestone10-curve
milestone10-report
```

## To think about

- Which mistakes in your module would a noiseless simulator catch before you
  spend QPU time, and which show up only with a fake backend?
- Your report fixes the seeds. Which numbers would still change if someone ran
  it on a real QPU next month, and how would you report that spread?

## Summary

- A module with plain functions lets the report, the tests and a QPU run share
  one implementation.
- The client-side `Estimator` and `Sampler` run the same code against a fake
  backend or a real one.
- A reproducible report lists parameters, results, versions and citations, and
  fixes every seed.
