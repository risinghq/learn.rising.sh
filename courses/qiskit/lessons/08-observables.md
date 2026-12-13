# Observables and synthesis

An observable is a physical property you can measure: the energy of a system,
its magnetization, the correlations between spins. Here you learn to write them
for a quantum computer and to measure them.

You need the previous lesson, where you saw `SparsePauliOp` and
`from_sparse_list`.

## Pauli strings

To measure an observable on $n$ qubits you have to write it as a sum of tensor
products of the four Pauli matrices: identity, $X$, $Y$ and $Z$. Because an
observable is Hermitian, the coefficients are real.

A classic example: spins on a line, with a $ZZ$ interaction between neighbors
and a transverse field in $X$. It is the Ising model of your project:

```python
from qiskit.quantum_info import SparsePauliOp

n = 4
interactions = [("ZZ", [i, i + 1], 1) for i in range(n - 1)]
field = [("X", [i], -1) for i in range(n)]
hamiltonian = SparsePauliOp.from_sparse_list(interactions + field, num_qubits=n)
```

### Before you print it, place a bet

How many terms will `hamiltonian` have?

<details>
<summary>Result</summary>

Seven: three neighbor pairs plus four fields. If you said eight, you counted
four pairs, but on an open line there is one fewer link than spins.

</details>

```python
print(hamiltonian)
```

```text
SparsePauliOp(['IIZZ', 'IZZI', 'ZZII', 'IIIX', 'IIXI', 'IXII', 'XIII'],
              coeffs=[ 1.+0.j,  1.+0.j,  1.+0.j, -1.+0.j, -1.+0.j, -1.+0.j, -1.+0.j])
```

The interactions are `ZZ` triples on qubits $i$ and $i+1$ with coefficient 1,
and the field is `X` on each qubit with coefficient $-1$.

## The mean magnetization

If instead of the energy you want the mean magnetization, the observable is the
sum of the $Z$ operators divided by $n$. It is a sum of single-qubit terms: one
triple per spin with the Pauli letter, the spin it acts on and the coefficient
$1/n$:

```python
m = 3
axis = "Y"
mean_y = SparsePauliOp.from_sparse_list([(axis, [i], 1 / m) for i in range(m)], num_qubits=m)
print(mean_y)
```

```text
SparsePauliOp(['IIY', 'IYI', 'YII'],
              coeffs=[0.33333333+0.j, 0.33333333+0.j, 0.33333333+0.j])
```

With three spins each term weighs a third. The letter is the axis: changing it
to `"X"` or `"Z"` averages the $X$ or the $Z$ operators without touching
anything else.

## From a matrix to Pauli strings

If your observable comes as a matrix, it can always be decomposed: Pauli strings
form a basis of the Hermitian matrices. Each coefficient is the trace of $O
\cdot P$ divided by $2^n$: the trace acts as an inner product. `from_operator`
does that computation:

```python
import numpy as np

matrix = np.array([[-1, 0, 0.5, -1], [0, 1, 1, 0.5], [0.5, 1, -1, 0], [-1, 0.5, 0, 1]])
observable = SparsePauliOp.from_operator(matrix)
print(observable)
```

```text
SparsePauliOp(['IZ', 'XI', 'YY'],
              coeffs=[-1. +0.j,  0.5+0.j,  1. -0.j])
```

This $4 \times 4$ matrix turns out to be $-Z$ on qubit 0, plus $\tfrac12 X$ on
qubit 1, plus $YY$.

**Compute.** How do you write the projector onto $|0\rangle$ in the Pauli basis?
Its matrix has a 1 in the top left corner and zeros everywhere else.

<details>
<summary>Answer</summary>

$\tfrac12(I + Z)$. The coefficients of $X$ and $Y$ are zero, and those of $I$
and $Z$ are $\tfrac12 \mathrm{Tr}(O I) = \tfrac12$ and $\tfrac12 \mathrm{Tr}(O
Z) = \tfrac12$.

</details>

## Measuring in another basis

Measuring projects onto the computational basis, so directly you can only
measure observables that are diagonal in it: those with only $I$ and $Z$. To
measure $X$ you first change basis with a Hadamard, because $HXH = Z$. To
measure $Y$, apply `sdg` and then `h`.

In this circuit qubit 0 is measured in the $X$ basis, qubit 1 in the $Y$ basis
and qubit 2 in the $Z$ basis, which needs nothing:

```python
from qiskit import QuantumCircuit

measure = QuantumCircuit(3)
measure.ry(0.8, 0)
measure.cx(0, 1)
measure.cx(1, 2)
measure.barrier()
measure.h(0)
measure.sdg(1)
measure.h(1)
measure.barrier()
measure.measure_all()
print(measure.draw())
```

```text
        ┌─────────┐           ░  ┌───┐       ░  ░ ┌─┐
   q_0: ┤ Ry(0.8) ├──■────────░──┤ H ├───────░──░─┤M├──────
        └─────────┘┌─┴─┐      ░ ┌┴───┴┐┌───┐ ░  ░ └╥┘┌─┐
   q_1: ───────────┤ X ├──■───░─┤ Sdg ├┤ H ├─░──░──╫─┤M├───
                   └───┘┌─┴─┐ ░ └─────┘└───┘ ░  ░  ║ └╥┘┌─┐
   q_2: ────────────────┤ X ├─░──────────────░──░──╫──╫─┤M├
                        └───┘ ░              ░  ░  ║  ║ └╥┘
meas: 3/═══════════════════════════════════════════╩══╩══╩═
                                                   0  1  2
```

Let us check the change of basis for $Y$: $|{+i}\rangle$ is the eigenstate of
$Y$ with value $+1$, so measured in $Y$ it must always give the bit `0`:

```python
from qiskit.primitives import StatevectorSampler

plus_i = QuantumCircuit(1)
plus_i.h(0)
plus_i.s(0)

in_y = plus_i.copy()
in_y.sdg(0)
in_y.h(0)
in_y.measure_all()
print(StatevectorSampler(seed=7).run([in_y], shots=512).result()[0].data.meas.get_counts())
```

```text
{'0': 512}
```

If you use Estimator, these basis changes happen on their own.

## Synthesizing a matrix

The inverse problem: you have a unitary matrix and you want a circuit that
implements it. That is called synthesis. For some classes of unitaries it is
efficient, such as Clifford ones or tensor products, but in general the cost
grows exponentially with the number of qubits.

If you do not know a better decomposition, `unitary` adds it as a gate, and
Qiskit synthesizes it when it transpiles. The warning: the circuits that come
out are usually deep, and a poor fit for noisy hardware.

Synthesis also helps to optimize. This circuit uses three two-qubit gates: two
CX and one CZ.

### Before you re-synthesize, place a bet

If we compute its matrix and synthesize it again, how many two-qubit gates will
be left?

<details>
<summary>Result</summary>

A single CX, surrounded by single-qubit rotations. A two-qubit matrix never
needs more than three two-qubit gates, and here one was enough.

</details>

```python
from qiskit.quantum_info import Operator

circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.sx(1)
circuit.cz(0, 1)
circuit.x(1)
circuit.x(0)
circuit.cx(0, 1)
circuit.h(0)

U = Operator(circuit)
better = QuantumCircuit(2)
better.unitary(U, range(2))
print(circuit.count_ops(), better.decompose().count_ops())
```

```text
OrderedDict({'h': 2, 'cx': 2, 'x': 2, 'sx': 1, 'cz': 1}) OrderedDict({'u': 4, 'cx': 1})
```

The `transpile` function does this re-synthesis on its own at high enough
optimization levels.

## Your turn

Three exercises on observables: predict how many terms an Ising Hamiltonian has,
add the basis change that lets a Sampler measure $Y$, and write the function
that builds the magnetization observable of a chain on the axis you ask for.

```exercise
ising-terms
measure-y
magnetization
```

## To think about

- The Hamiltonian of a closed chain joins the last spin to the first. How many
  terms would it have with $n$ spins?
- Measuring in $Y$ uses `sdg` and `h`, in that order. What would happen if you
  wrote them the other way around?

## Summary

- Every observable is a sum of Pauli strings; `from_sparse_list` builds them
  from triples.
- `from_operator` decomposes any Hermitian matrix.
- To measure $X$ or $Y$ you have to change basis, except with Estimator.
- Synthesis turns matrices into gates, and sometimes shortens circuits.

To go further on your own:

- Build the 12-qubit Ising model from the original guide and compute its
  expectation value on $|0\rangle^{\otimes 12}$ with
  `Statevector(...).expectation_value(H)`.
- Take a random 2-qubit circuit with `random_circuit(2, 10)` and re-synthesize
  it. How many CX gates are left at most? The general answer is 3.
- The original IBM guides:
  [specify-observables-pauli](https://quantum.cloud.ibm.com/docs/en/guides/specify-observables-pauli)
  and
  [synthesize-unitary-operators](https://quantum.cloud.ibm.com/docs/en/guides/synthesize-unitary-operators).
