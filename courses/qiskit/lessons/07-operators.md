# Three classes of operators

In Qiskit, operators live in the `quantum_info` module. Here you meet the three
main classes and how to combine them.

You need the previous lesson, where you used `SparsePauliOp` for an observable.

`SparsePauliOp` represents an operator as a linear combination of Pauli strings:
it is the class you will use most for observables. `Pauli` represents a single
string, with a phase. `Operator` stores the full dense matrix: very general, but
its memory grows exponentially with the number of qubits.

## SparsePauliOp

The most flexible way to create a `SparsePauliOp` is `from_sparse_list`. It
takes triples: the Pauli string, the indices of the qubits it acts on, and the
coefficient.

```python
from qiskit.quantum_info import SparsePauliOp

op1 = SparsePauliOp.from_sparse_list([("ZX", [1, 4], 1.0), ("YY", [0, 3], -1 + 1j)], num_qubits=5)
print(op1)
```

```text
SparsePauliOp(['XIIZI', 'IYIIY'],
              coeffs=[ 1.+0.j, -1.+1.j])
```

Here `ZX` acts on qubits 1 and 4 with coefficient 1, and `YY` on qubits 0 and 3
with coefficient $-1 + i$. In the output each string has five letters, with
qubit 0 on the right: the `Z` landed on qubit 1 and the `X` on qubit 4.

`SparsePauliOp` objects can be added, multiplied by scalars, composed and
combined in a tensor product:

```python
op2 = SparsePauliOp.from_sparse_list(
    [("XXZ", [0, 1, 4], 1 + 2j), ("ZZ", [1, 2], -1 + 1j)], num_qubits=5
)

print(op1 + op2)
print((2 * op1).coeffs)
print(op1 @ op2)
print(op1.tensor(op2).num_qubits)
```

```text
SparsePauliOp(['XIIZI', 'IYIIY', 'ZIIXX', 'IIZZI'],
              coeffs=[ 1.+0.j, -1.+1.j,  1.+2.j, -1.+1.j])
[ 2.+0.j -2.+2.j]
SparsePauliOp(['YIIYX', 'XIZII', 'ZYIXZ', 'IYZZY'],
              coeffs=[ 1.+2.j, -1.+1.j, -1.+3.j,  0.-2.j])
10
```

The sum joins the terms. The scalar multiplies the coefficients. The at sign is
the operator product, which multiplies each pair of strings with the Pauli
algebra. And `tensor` forms the tensor product: the result lives on ten qubits.

## Pauli

`Pauli` represents a single string, with a phase that can be $1$, $i$, $-1$ or
$-i$. It is written as text, with an optional prefix for the phase:

```python
from qiskit.quantum_info import Pauli

p = Pauli("iXX")
print(p.phase)
print(Pauli("XY").commutes(Pauli("YX")))
print(Pauli("XI").anticommutes(Pauli("ZI")))
```

```text
3
True
True
```

Internally the phase is stored as an integer, the power of $-i$: for `iXX` it is
3 because $(-i)^3 = i$. `Pauli` also has useful methods: the adjoint, whether it
commutes or anticommutes with another string, the product with another string
and its matrix.

## Operator

`Operator` stores the full matrix. You create it from a NumPy array, from a
`Pauli`, from a gate or from a whole circuit:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
U = Operator(bell)
print(U.input_dims(), U.output_dims())
```

```text
(2, 2) (2, 2)
```

`Operator` of a circuit computes its unitary matrix without a simulator, but it
fails if there are measurements, resets or conditional operations.

It also stores the dimensions of the subsystems: a $2^N \times 2^M$ matrix is
read as an operator with $M$ input qubits and $N$ output qubits. If the
dimension is not a power of two, such as 6, it is taken as a single subsystem,
although you can give it in parts, for example one qubit and one qutrit with
`input_dims=[2, 3]`.

## Combining operators

`Operator` objects combine in several ways, and the order matters:

- `A.tensor(B)` is $A \otimes B$: `B` sits on subsystem 0 and `A` on
  subsystem 1.
- `A.expand(B)` is $B \otimes A$: the same the other way around.
- `A.compose(B)` is matrix multiplication, with `B` applied after `A`: the
  product $B \cdot A$. With `front=True` it flips.
- With `qargs` you compose a small operator onto some qubits of a large one.

**Compute.** If `A` is the operator $Y$ and `B` is $X$, which Pauli string
equals `A.compose(B)`?

<details>
<summary>Answer</summary>

`A.compose(B)` is $X \cdot Y = iZ$: the string `iZ`. Think of a circuit: what is
applied first sits on the right of the product.

</details>

With `qargs` you choose which qubits of the large operator the small one acts
on. The first index receives qubit 0 of the small operator, the second its qubit
1:

```python
big = Operator(np.eye(8))
placed = big.compose(Operator(Pauli("XZ")), qargs=[2, 1])
print(SparsePauliOp.from_operator(placed))
```

```text
SparsePauliOp(['ZXI'],
              coeffs=[1.+0.j])
```

In `XZ` the `Z` is qubit 0 and the `X` is qubit 1, so with `qargs=[2, 1]` the
`Z` lands on qubit 2 and the `X` on qubit 1: the string `ZXI`.

`Operator` objects can also be added and multiplied by scalars. But be careful:
`tensor`, `expand` and `compose` keep unitarity, and linear combinations do not:

```python
XX = Operator(Pauli("XX"))
YY = Operator(Pauli("YY"))
ZZ = Operator(Pauli("ZZ"))
op = 0.5 * (XX + YY - 3 * ZZ)
print(op.is_unitary())
```

```text
False
```

Unitary operators go into a circuit with `append`, as a `UnitaryGate`. A `Pauli`
can also be added directly, and it turns into Pauli gates.

## Comparing operators

Two `Operator` objects are compared with `==`, which checks every element of the
matrix.

### Before you compare, place a bet

Multiplying a gate by $e^{i/2}$ only adds a global phase: physically it is the
same operation. What does `==` answer?

<details>
<summary>Result</summary>

False. Two unitaries that differ only by a global phase are not equal for `==`,
even though they are the same operation. If you bet on true, you thought like a
physicist; `==` thinks like a mathematician.

</details>

```python
from qiskit.circuit.library import XGate
from qiskit.quantum_info import process_fidelity

print(Operator(Pauli("X")) == Operator(XGate()))
print(Operator(XGate()) == np.exp(0.5j) * Operator(XGate()))
print(process_fidelity(Operator(XGate()), np.exp(0.5j) * Operator(XGate())))
```

```text
True
False
1.0
```

To compare without the phase there is `process_fidelity`, a measure of how
similar two quantum channels are. For unitaries it does not depend on the global
phase, and here it gives exactly 1.

## Your turn

Three exercises on operators: predict the product that `compose` computes, use
`qargs` to place an operator on the qubits you choose, and write a function that
builds the Heisenberg chain for any number of spins.

```exercise
compose-order
compose-qargs
heisenberg-chain
```

## To think about

- Why does `Operator` not work for an observable on 100 qubits, while
  `SparsePauliOp` does?
- Why `process_fidelity` and not `==` when you compare two transpiled circuits?

## Summary

- `SparsePauliOp` for observables: sums of Pauli strings, built with
  `from_sparse_list`.
- `Pauli` for a single string with a phase.
- `Operator` for small dense matrices, with `tensor`, `expand`, `compose` and
  sums.
- To compare unitaries regardless of the global phase, use `process_fidelity`.

To go further on your own:

- Check that the `Operator` of an H, CX, H circuit matches the matrix you
  compute by hand.
- Build `SparsePauliOp(["XX", "YY", "ZZ"])` and check with `.to_matrix()` that
  its eigenvalues are $1, 1, 1, -3$.
- The original IBM guides:
  [operators-overview](https://quantum.cloud.ibm.com/docs/en/guides/operators-overview)
  and
  [operator-class](https://quantum.cloud.ibm.com/docs/en/guides/operator-class).
