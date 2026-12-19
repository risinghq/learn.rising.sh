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

## Shots and noise are two errors

The noisy 1.9008 mixes two errors. One is the noise of the chip, which moves the
centre: forty runs with different seeds average 1.936, so the noise costs 0.064.
The other is sampling. The Estimator runs 4096 shots by default, and one run
scatters around the centre with a standard deviation near $1 \/ sqrt(N) =
0.016$. The forty runs measured 0.0157. The 1.9008 is one run, about two
standard deviations below the centre.

Slide the shots and watch which error is larger:

```figure
bias-shots
```

The two errors meet where $1 \/ sqrt(N) = 0.064$, at about 244 shots. Below that
the spread hides the bias. Above it every run lands below 2, and more shots only
make the wrong answer sharper. The option `default_precision` asks for a target
spread $p$ and costs about $1 \/ p^2$ shots. Measured with this Estimator,
precision 1/8 gave a spread of 0.155, 1/32 gave 0.039 and 1/128 gave 0.007. Each
halving of the spread costs four times the shots, and none of it moves the
centre. Mitigation, later in the course, does.

**Think.** You take a circuit and rewrite it with the basis gates of the chip
and its connectivity. In which step of the pattern does that happen?

<details data-kind="written" data-id="isa-step">
<summary>Answer</summary>

In optimize. Translating to basis gates and respecting the coupling map is what
produces an ISA circuit.

- Names the optimize step.
- Links basis gates and the coupling map to an ISA circuit.

</details>

**Think.** You want the expectation value of an observable on your circuit.
Which primitive do you use?

<details data-kind="written" data-id="estimator-choice">
<summary>Answer</summary>

Estimator. It returns expectation values of observables directly, and it offers
more mitigation options. With Sampler you would have to rebuild the value from
samples.

- Picks Estimator.
- Says it returns expectation values directly.
- Notes that Sampler would need the value rebuilt from samples.

</details>

## What goes wrong

The optimize step changes the circuit, and everything you run with it has to
follow. Take a pair on qubits 0 and 2 of a three-qubit circuit. On Belem the
transpiler puts them on physical qubits 2 and 1:

```python
pm1 = generate_preset_pass_manager(optimization_level=1, backend=backend, seed_transpiler=1)
pair = QuantumCircuit(3)
pair.h(0)
pair.cx(0, 2)
pair_isa = pm1.run(pair)
print(pair_isa.layout.final_index_layout())

zz = SparsePauliOp("ZIZ")
exact = StatevectorEstimator()
for name, obs in [
    ("apply_layout", zz.apply_layout(pair_isa.layout)),
    ("padded", SparsePauliOp("IIZIZ")),
]:
    print(name, exact.run([(pair_isa, obs)]).result()[0].data.evs)

try:
    exact.run([(pair_isa, zz)]).result()
except ValueError as error:
    print(str(error)[:60])
```

```text
[2, 4, 1]
apply_layout 0.9999999999999998
padded 0.0
The number of qubits of the circuit (5) does not match the n
```

- **The observable is not mapped.** The primitive refuses it, as the last line
  shows. That error is the good case.
- **The observable is padded by hand.** `IIZIZ` has the right size and the wrong
  qubits: it measures physical qubits 0 and 2, and qubit 0 holds nothing. The
  result is 0 instead of 1, with no error. `apply_layout` reads where each qubit
  went.
- **The circuit is not ISA.** A backend runs only its own gates. The Estimator
  with `FakeBelemV2` rejects an `h` with `unknown instruction: h`. Run the
  optimize step on every circuit you submit, even a small one.
- **The seed hides the spread.** A fixed `seed_simulator` gives the same 1.9008
  every time. That number is one draw, and a second seed gives another. Compare
  two settings only when the gap between them is larger than $2 \/ sqrt(N)$.

```exercise
isa-belem
ideal-value
estimator-pattern
map-observable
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
