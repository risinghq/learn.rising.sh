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

<details>
<summary>Answer</summary>

`Estimator` with TREX. `Sampler` does not use the resilience levels of
`Estimator`, and ZNE is an expectation value technique, not a `Sampler` one.

</details>

**Think.** You set a base level and also turn on an individual option. Can that
option change the level's base value?

<details>
<summary>Answer</summary>

Yes: explicit options are applied on top of the level's base configuration and
can replace its values, with any compatible level.

</details>

## Your turn

Three exercises. Read what an `Estimator` has by default and bet which level it
is. Start from level 0 and turn on TREX and ZNE by hand. Write a function that
prepares either primitive and rejects TREX or ZNE for `Sampler`.

```exercise
default-options
trex-and-zne
prepare-primitive
```

## To think about

- The default level already applies TREX without you asking. What advantage and
  what risk come from a mitigation being on by default?
- For your Ising chain, would you start with level 1, level 2 or individual
  options? What would you measure to decide?

## Summary

- `Estimator` offers levels 0, 1 and 2; 1 is the default and 2 adds ZNE and
  twirling.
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
