# The four steps of a Qiskit pattern

Every program that runs on a quantum computer follows the same recipe, from a
toy example to a large-scale experiment. Here you walk through it with a program
that runs on your own computer.

You need the previous lesson, where you built and ran a Bell state.

## The four steps

A Qiskit pattern has four steps: map the problem to circuits and operators,
optimize them for the hardware, run them, and postprocess the results. Software
blocks fill each step, and the pattern runs the same on your computer, in the
cloud or deployed with Qiskit Serverless.

When you map, decide now what result you want. If you need bit samples, you will
use Sampler. If you want expectation values of observables, use Estimator, which
also offers more error mitigation options. Sometimes it also helps to think
early about how the problem will fit on the qubits of the chip, the IBM heavy
hex lattice, if the structure of the problem allows it.

Optimizing transforms the abstract circuits for the hardware. The result must be
an ISA circuit, named for the instruction set architecture: it uses only the
basis gates the chip understands, and its two-qubit gates respect the coupling
map. Only ISA circuits can run on IBM hardware. Before you run, test them on a
simulator.

When you run, you can send the circuits in a batch, which lets them transpile in
parallel, or in a session, which suits iterative work without waiting in the
queue each time. Here you also choose error suppression and mitigation options.
The output depends on the primitive: Sampler returns the bits measured in each
shot, and Estimator returns expectation values of observables.

Postprocessing turns the outputs into the answer to the original problem. It can
mean plotting the results, mitigating readout errors, marginalizing the
distributions to keep a few qubits, or discarding the results that break a
physical property of the problem, such as the particle number or the parity.
That is called postselection.

## The full program

Here are the four steps together, on a fake five-qubit backend that imitates the
Belem processor and runs on your computer.

Mapping is a Bell circuit and the observable ZZ plus XX:

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
obs = SparsePauliOp(["ZZ", "XX"])
```

Optimizing uses a pass manager prepared for the backend, which produces the ISA
circuit:

```python
backend = FakeBelemV2()
pm = generate_preset_pass_manager(optimization_level=1, backend=backend)
isa = pm.run(qc)
print(isa.count_ops())
```

```text
OrderedDict({'rz': 2, 'sx': 1, 'cx': 1})
```

The Hadamard and the CNOT were rewritten with the basis gates of the chip: Z
rotations, square root of X and a CNOT between neighbors.

The observable has to act on the physical qubits where the circuit ended up. The
ISA circuit remembers that assignment in its `layout`, and `apply_layout`
rearranges the observable with it:

```python
isa_obs = obs.apply_layout(isa.layout)
print(isa_obs)
```

```text
SparsePauliOp(['IIIZZ', 'IIIXX'],
              coeffs=[1.+0.j, 1.+0.j])
```

The observable grew from two to five qubits, those of the chip, with each letter
on the correct physical qubit.

## Run and read the value

Running is one call to the primitive with a list of PUBs: each is a tuple of an
ISA circuit and an adapted observable. Postprocessing is reading the expectation
value, which sits in `data.evs` of the first result.

### Before you run, place a bet

For an ideal Bell state, ZZ is 1 and XX is 1: the sum should be exactly 2. But
`FakeBelemV2` includes a model of the noise of the real processor. What do you
think the program will print?

<details>
<summary>Result</summary>

A number near 1.9, not 2. The gap is the noise of the model, and a good part of
the course is about how to reduce it.

</details>

```python
from qiskit_ibm_runtime.executor_estimator import Estimator

estimator = Estimator(mode=backend, options={"simulator": {"seed_simulator": 7}})
result = estimator.run([(isa, isa_obs)]).result()
print(result[0].data.evs)
```

```text
1.9007890375500187
```

The `seed_simulator` fixes the simulator's randomness so the output repeats.

Without noise, the same PUB gives the ideal value. `StatevectorEstimator`
computes the exact state instead of sampling it with a noise model:

```python
from qiskit.primitives import StatevectorEstimator

exact = StatevectorEstimator().run([(isa, isa_obs)]).result()
print(exact[0].data.evs)
```

```text
1.9999999999999996
```

**Think.** You take a circuit and rewrite it with the basis gates of the chip
and its connectivity. In which step of the pattern does that happen?

<details>
<summary>Answer</summary>

In optimize. Translating to basis gates and respecting the coupling map is what
produces an ISA circuit.

</details>

**Think.** You want the expectation value of an observable on your circuit.
Which primitive do you use?

<details>
<summary>Answer</summary>

Estimator. It returns expectation values of observables directly, and it offers
more mitigation options. With Sampler you would have to rebuild the value from
samples.

</details>

## Your turn

Three exercises on the pattern: turn a circuit into an ISA circuit for the
five-qubit chip, fix an expectation value that forgets the layout of the ISA
circuit, and write the whole pattern as one function that works for any circuit
and any level.

```exercise
isa-belem
ideal-value
estimator-pattern
```

## To think about

- What happens if you run the PUB without `apply_layout` on the observable, when
  the transpiler permuted the qubits?
- The same four steps serve for a simulator and for a QPU. In which step do you
  think the program changes most between the two?

## Summary

- Every program follows four steps: map, optimize, run and postprocess.
- On IBM hardware only ISA circuits run: basis gates and the connectivity of the
  chip.
- `apply_layout` carries the observable to the physical qubits of the ISA
  circuit.
- Sampler gives bits; Estimator gives expectation values. `StatevectorEstimator`
  gives the exact value, without noise.

To go further on your own:

- Run the full program with `optimization_level` at 0 and at 3, and compare
  `isa.count_ops()`.
- Change the observable to `SparsePauliOp(["ZZ", "XX", "YY"])`. What ideal value
  do you expect for the Bell state?
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/intro-to-patterns).
