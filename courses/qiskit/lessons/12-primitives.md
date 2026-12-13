# The primitives: Sampler and Estimator

Running a circuit is not calling the backend bare. You use a primitive: the
smallest instruction from which something useful is built at a given level of
abstraction. There are two. `Sampler` returns the measured bit strings.
`Estimator` computes expectation values of observables.

You need to build circuits with `QuantumCircuit`, `h`, `cx` and `measure_all`,
and read counts with `get_counts`, as in the first lesson.

## The same state, two questions

The two most common tasks of a quantum computer are estimating expectation
values and sampling states:

- `Estimator` computes $\langle\psi|\,O\,|\psi\rangle$. It takes the circuit
  **without** measurements and the observables.
- `Sampler` samples the output register. It takes the circuit **with**
  measurements and returns the bits of each shot.

### Before you run, bet

On the Bell state, `Estimator` gets three observables: `ZZ` (both qubits at
once), `ZI` (only qubit 1) and `XX` (both in the X basis). Which three
expectation values does it return?

1. `[1, 1, 1]`
2. `[1, 0, 1]`
3. `[0, 0, 0]`
4. `[1, 0, 0]`

Pick one and run the code.

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator, StatevectorSampler

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
obs = [SparsePauliOp(p) for p in ["ZZ", "ZI", "XX"]]
print(StatevectorEstimator().run([(bell, obs)]).result()[0].data.evs)

bell.measure_all()
print(StatevectorSampler(seed=3).run([bell], shots=1024).result()[0].data.meas.get_counts())
```

```text
[1. 0. 1.]
{'00': 515, '11': 509}
```

<details>
<summary>Result</summary>

It was option 2: `[1, 0, 1]`. `ZZ` is 1 because the two qubits always agree.
`ZI` is 0 because qubit 1 on its own is a perfect coin. `XX` is 1 because the
agreement also holds in the X basis.

</details>

`Estimator` returns numbers. `Sampler` returns measured strings. It is the same
state seen in two ways: the primitive you pick decides which question you ask.

**Calculate.** Estimate $\langle ZZ\rangle$ from the counts: each shot adds $+1$
if the two bits agree and $-1$ if they differ.

<details>
<summary>Answer</summary>

Exactly 1. All 1024 shots are `00` or `11`, where the bits agree, so the average
is $(515+509)/1024 = 1$.

</details>

Qiskit writes qubit 0 on the right of the string: in `01`, qubit 1 is 0 and
qubit 0 is 1.

## Base classes and implementations

There are two levels. The base classes `BaseEstimatorV2` and `BaseSamplerV2`, in
`qiskit.primitives`, define the common interface. The implementations are built
on top of them, all with the same shape of use:

| Implementation                                                                   | Where it runs   | What for                               |
| -------------------------------------------------------------------------------- | --------------- | -------------------------------------- |
| `qiskit_ibm_runtime.executor_estimator.Estimator` and `executor_sampler.Sampler` | IBM hardware    | error mitigation with options          |
| `StatevectorEstimator` and `StatevectorSampler`                                  | your computer   | exact simulation, prototypes           |
| `BackendEstimatorV2` and `BackendSamplerV2`                                      | any `BackendV2` | providers without their own primitives |
| the ones in Qiskit Aer                                                           | your computer   | simulation with noise                  |

The `run` method is the same in all of them: it takes a list of tuples, one per
circuit, and returns a result. The options are not the same: each implementation
documents its own. In the IBM ones, for example, turning on error mitigation is
one line:

```python
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

estimator = Estimator(mode=FakeManilaV2())
estimator.options.resilience_level = 2
print(estimator.options.resilience_level)
```

```text
2
```

That extra layer is the advantage: advanced mitigation techniques without
implementing them yourself. And for a hardware maker, implementing primitives is
the way to offer its best capabilities.

## Backend primitives

`BackendEstimatorV2` and `BackendSamplerV2` are generic: they wrap any object
that implements the `BackendV2` interface, even if its provider has no
primitives of its own. Two details: `BackendEstimatorV2` has no built-in error
mitigation, and `BackendSamplerV2` needs the backend to support the `memory`
option so it can return each shot.

Here `BackendSamplerV2` samples the Bell circuit on `GenericBackendV2`, a fake
backend with a noise model:

```python
from qiskit.primitives import BackendSamplerV2
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

backend = GenericBackendV2(2, seed=1)
isa_bell = generate_preset_pass_manager(1, backend=backend).run(bell)
sampler = BackendSamplerV2(backend=backend, options=dict(seed_simulator=3))
counts = sampler.run([isa_bell], shots=1024).result()[0].data.meas.get_counts()
print(counts)
```

```text
{'00': 502, '11': 508, '01': 7, '10': 7}
```

`01` and `10` appear: the fake backend adds errors, just like real hardware.
`generate_preset_pass_manager` transpiles the circuit to the backend's gate set,
something the reference primitives did not ask for.

**Think.** A manufacturer gives you a backend that only offers `backend.run()`.
How do you use primitive-style code on it?

<details>
<summary>Answer</summary>

With `BackendSamplerV2(backend=...)` or `BackendEstimatorV2(backend=...)`: they
give the primitive interface over any `BackendV2`.

</details>

## Your turn

Three exercises on the primitives: bet the three expectation values of the Bell
state, swap one implementation for another without touching the rest of the
code, and compute an expectation value from counts.

```exercise
two-views
backend-sampler
z-from-counts
```

## To think about

- In the Bell state, why does `Estimator` give 0 for `ZI` and 1 for `ZZ`?
  Explain it with what would come out in the `Sampler` counts.
- `run` is the same in all the implementations, but the options are not. What
  advantage and what risk do you see when moving from a simulator to a QPU?

## Summary

- A primitive is the simplest instruction that is useful at a level of
  abstraction.
- `Estimator` returns expectation values. `Sampler` returns bit samples.
- `BaseEstimatorV2` and `BaseSamplerV2` define the interface. The
  implementations are the IBM ones, `Statevector*`, `Backend*` and the Aer ones.
- They all take the same inputs. The options change with the implementation.

To go further on your own:

- Run the same Bell circuit with `StatevectorSampler` and with
  `BackendSamplerV2(backend=GenericBackendV2(2))`, and compare the counts.
- Original guides:
  [primitives](https://quantum.cloud.ibm.com/docs/en/guides/primitives),
  [get-started-with-backend-primitives](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-backend-primitives).
