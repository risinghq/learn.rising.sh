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
with coefficient $- 1 + i$. In the output each string has five letters, with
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

`Pauli` represents a single string, with a phase that can be $1$, $i$, $- 1$ or
$- i$. It is written as text, with an optional prefix for the phase:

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

Internally the phase is stored as an integer, the power of $- i$: for `iXX` it
is 3 because $( - i )^3 = i$. `Pauli` also has useful methods: the adjoint,
whether it commutes or anticommutes with another string, the product with
another string and its matrix.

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

It also stores the dimensions of the subsystems: a $2^N times 2^M$ matrix is
read as an operator with $M$ input qubits and $N$ output qubits. If the
dimension is not a power of two, such as 6, it is taken as a single subsystem,
although you can give it in parts, for example one qubit and one qutrit with
`input_dims=[2, 3]`.

## What each class costs

The same Hamiltonian can live in either class. Take the Heisenberg chain on ten
qubits, with an $X X$, a $Y Y$ and a $Z Z$ term on each of its nine pairs:

```python
chain = SparsePauliOp.from_sparse_list(
    [(p * 2, [i, i + 1], 1.0) for i in range(9) for p in "XYZ"], num_qubits=10
)
dense = chain.to_matrix()
print(len(chain), chain.paulis.x.nbytes + chain.paulis.z.nbytes + chain.coeffs.nbytes)
print(dense.shape, dense.nbytes)
```

```text
27 972
(1024, 1024) 16777216
```

The `SparsePauliOp` keeps 27 terms: two rows of ten bits for each string, and a
16-byte complex coefficient. That is 972 bytes. The dense matrix has $4^10$
entries of 16 bytes each, 16 MB. Each extra qubit multiplies the matrix by four
and adds three terms to the list.

```figure
operator-memory
```

A 16 GB laptop holds a dense `Operator` up to 15 qubits, and then nothing else.
A single state vector, $16 dot 2^n$ bytes, fits up to 30. The Pauli list of this
chain stays under 12 KB at 40 qubits.

Time grows faster than memory. Composing two dense operators is a matrix
product, $8^n$ multiplications. Measured here, it took 0.074 s at 10 qubits and
0.5 s at 11. At 14 qubits that is about four minutes. So `Operator` is for
checking small circuits and gates. Observables and Hamiltonians stay
`SparsePauliOp`.

## Combining operators

`Operator` objects combine in several ways, and the order matters:

- `A.tensor(B)` is $A times.o B$: `B` sits on subsystem 0 and `A` on
  subsystem 1.
- `A.expand(B)` is $B times.o A$: the same the other way around.
- `A.compose(B)` is matrix multiplication, with `B` applied after `A`: the
  product $B dot A$. With `front=True` it flips.
- With `qargs` you compose a small operator onto some qubits of a large one.

**Compute.** If `A` is the operator $Y$ and `B` is $X$, which Pauli string
equals `A.compose(B)`?

<details>
<summary>Answer</summary>

`A.compose(B)` is $X dot Y = i Z$: the string `iZ`. Think of a circuit: what is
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

Multiplying a gate by $e^(i / 2)$ only adds a global phase: physically it is the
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

## What goes wrong

One of these mistakes raises an error. The others return a valid object with the
wrong meaning:

```python
square = chain @ chain
print(len(square), len(square.simplify()))

xx = SparsePauliOp("XX")
zz = SparsePauliOp("ZZ")
print(xx @ zz - zz @ xx)
print((xx @ zz - zz @ xx).simplify())

measured = QuantumCircuit(1, 1)
measured.h(0)
measured.measure(0, 0)
try:
    Operator(measured)
except Exception as error:
    print(type(error).__name__, error)
```

```text
729 304
SparsePauliOp(['YY', 'YY'],
              coeffs=[-1.+0.j,  1.-0.j])
SparsePauliOp(['II'],
              coeffs=[0.+0.j])
QiskitError 'Cannot apply operation with classical bits: measure'
```

- **Products are not simplified.** The square of the chain lists all $27 times
  27 = 729$ products, though only 304 strings are distinct. Each extra term is
  another expectation value for the Estimator to compute. Call `simplify()`
  after `@`, and before you count terms or send the operator.
- **Zero does not look like zero.** $X X$ and $Z Z$ commute, so the commutator
  is zero. Unsimplified, it prints two $Y Y$ terms that cancel. Simplified, it
  is the identity with coefficient 0. Test for zero with `simplify()` and the
  coefficients, never with the number of terms.
- **A measured circuit has no Operator.** `Operator` builds the unitary of the
  whole circuit, and a measurement is not unitary. Call
  `remove_final_measurements()` on a copy first.
- **The order of `compose` and `qargs` is silent.** `A.compose(B)` is $B dot A$,
  and `qargs=[2, 1]` puts qubit 0 of the small operator on qubit 2. A wrong
  order still returns a valid operator; only a check against a known answer
  finds it.
- **`==` sees the global phase.** Two transpiled versions of a circuit can
  differ by a phase and fail `==`. Compare them with `process_fidelity`, or with
  `Operator.equiv`, which ignores the phase.

```exercise
compose-order
compose-qargs
heisenberg-chain
commutator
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
  its eigenvalues are $1 , 1 , 1 , - 3$.
- The original IBM guides:
  [operators-overview](https://quantum.cloud.ibm.com/docs/en/guides/operators-overview)
  and
  [operator-class](https://quantum.cloud.ibm.com/docs/en/guides/operator-class).
