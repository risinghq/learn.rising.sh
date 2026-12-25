# Bit order

With $n$ qubits, they are numbered from 0 to $n - 1$. The question is in what
order they are written, in memory and on screen. Each program picks a
convention, and Qiskit uses little endian: qubit 0 is the least significant bit.
Here you will see how to read that convention in diagrams, strings, integers,
statevectors and matrices.

You need to know how to build and measure circuits.

## Where each qubit is

A circuit keeps its qubits in a list, `qc.qubits`, and the index in the list is
the qubit's label. In diagrams, qubit 0 is at the top and the last one at the
bottom.

### Before you measure, make a bet

This circuit puts an X on qubit 1, the one at the bottom, and measures both.
Which string does `get_counts()` return?

1. `'01'`
2. `'10'`
3. Each of them half of the time.

<details data-answer="2">
<summary>Result</summary>

`'10'`. Qubit 0 is the least significant bit and goes on the right of the
string. If you bet `'01'`, you read the string with qubit 0 on the left: it is
the most common mistake.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)

qc = QuantumCircuit(2)
qc.x(1)
qc.measure_all()
print(sampler.run([qc], shots=1024).result()[0].data.meas.get_counts())
```

```text
{'10': 1024}
```

## From the string to the number

When you read the bits as a number, bit $k$ is worth $2^k$: bit 0 is the least
significant. The X on qubit 1 gives the number 2. When you write the string, bit
$n - 1$ goes on the left and bit 0 on the right, as we write numbers: the most
significant digit first.

$$
underbrace(1, q_1) thin underbrace(0, q_0) quad = 1 dot 2^1 + 0 dot 2^0 = 2
$$

`get_counts` returns strings; `get_int_counts` returns the same results as
integers:

```python
q3 = QuantumCircuit(3)
q3.x(2)
q3.measure_all()
res = sampler.run([q3], shots=1024).result()[0].data.meas
print(res.get_counts())
print(res.get_int_counts())
```

```text
{'100': 1024}
{4: 1024}
```

The X is on qubit 2, so the integer is $2^2 = 4$ and the string is `'100'`.
Click the qubits and see where each one lands:

```figure
bit-order
```

## From the index to the state

The same rule works to create states from a string.
`Statevector.from_label("0+")` puts qubit 0 in $| + chevron.r$ and qubit 1 in $|
0 chevron.r$: the label on the right is the one for qubit 0.

And in the statevector, the amplitude at index $x$ corresponds to the basis
state $x$ written in binary: index 1 is $| 01 chevron.r$ and index 2 is $| 10
chevron.r$.

```python
from qiskit.quantum_info import Statevector

sv = Statevector.from_label("0+")
print(sv.probabilities())
print(sv[1])
print(sv[2])
```

```text
[0.5 0.5 0.  0. ]
(0.7071067811865475+0j)
0j
```

The probabilities split half to $| 00 chevron.r$ and half to $| 01 chevron.r$:
qubit 0 is in superposition and qubit 1 is 0.

**Think.** A three-qubit vector has its only nonzero amplitude at index 6. Which
qubits are 1?

<details data-kind="written" data-id="index-six">
<summary>Answer</summary>

$q_2$ and $q_1$: $6 = 110_2$, so $q_2 = 1$, $q_1 = 1$ and $q_0 = 0$.

- $q_2$ and $q_1$ are 1.
- $6 = 110_2$.
- $q_0$ is the last bit, so it is 0.

</details>

## The matrix of a controlled gate

Controlled gates follow the order control, target: `cx(0, 1)` puts the control
on qubit 0 and the target on qubit 1. With Qiskit's convention, this CX swaps $|
01 chevron.r$ with $| 11 chevron.r$: when qubit 0, the one on the right, is 1,
it flips the one on the left.

$$
"CX"_(0 -> 1) = mat(1 , 0 , 0 , 0; 0 , 0 , 0 , 1; 0 , 0 , 1 , 0; 0 , 1 , 0 , 0)
$$

Rows and columns follow the order $| 00 chevron.r , | 01 chevron.r , | 10
chevron.r , | 11 chevron.r$. It is not the matrix that appears in many books,
where the control is usually the qubit on the left. Qiskit gives you its own
directly:

```python
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Operator

print(Operator(CXGate()).data.real)
```

```text
[[1. 0. 0. 0.]
 [0. 0. 0. 1.]
 [0. 0. 1. 0.]
 [0. 1. 0. 0.]]
```

## Flip the view

`qc.draw(reverse_bits=True)` draws qubit 0 at the bottom. It only changes the
drawing. In contrast, `qc.reverse_bits()` returns a new circuit with the labels
reversed: there the X does move to act on qubit 1.

```python
qc = QuantumCircuit(2)
qc.x(0)
print(qc.draw(reverse_bits=True))
print(qc.reverse_bits().draw())
```

```text

q_1: ─────
     ┌───┐
q_0: ┤ X ├
     └───┘

q_0: ─────
     ┌───┐
q_1: ┤ X ├
     └───┘
```

The same trap waits when you ask for arrays of bits. On a `Sampler` result,
`to_bool_array()` puts qubit 0 last by default, like the string. `Executor`, a
primitive with its own lesson later, returns arrays with qubit 0 first. Pass
`order="little"` to the first one to make them match.

## What goes wrong

A wrong bit order raises no error. The counts are valid, the code runs, and the
answer belongs to another qubit. Each case below runs on four qubits with an X
on qubit 0:

```python
from qiskit.quantum_info import SparsePauliOp

qc = QuantumCircuit(4)
qc.x(0)
qc.measure_all()
res = sampler.run([qc], shots=100).result()[0].data.meas
s = next(iter(res.get_counts()))
print(s, s[0], s[-1])
print(res.slice_bits([0]).get_counts())

sv = Statevector.from_label("0001")
print(sv.expectation_value(SparsePauliOp("ZIII")).real)
print(sv.expectation_value(SparsePauliOp("IIIZ")).real)

one = Statevector.from_label("1")
zero = Statevector.from_label("0")
print(one.tensor(zero) == Statevector.from_label("10"))
print(one.expand(zero) == Statevector.from_label("01"))
print(Operator(CXGate()).reverse_qargs().data.real)
```

```text
0001 0 1
{'1': 100}
1.0
-1.0
True
True
[[1. 0. 0. 0.]
 [0. 1. 0. 0.]
 [0. 0. 0. 1.]
 [0. 0. 1. 0.]]
```

- **Indexing the string.** `s[0]` is qubit 3, not qubit 0. Qubit $k$ is
  `s[-1 - k]`, or ask for it by number with `res.slice_bits([k])`.
- **Pauli labels.** They follow the string: `"ZIII"` measures qubit 3, so it
  gives $+1$ on a state where qubit 0 is 1. The Z on qubit 0 is `"IIIZ"`.
- **Building states from pieces.** `a.tensor(b)` puts `a` on the higher qubit,
  as `np.kron(a, b)` does. `a.expand(b)` puts `a` on qubit 0.
- **A matrix from a book.** Most books write CX with the control on the left
  qubit. That matrix is Qiskit's `cx(1, 0)`, which `reverse_qargs()` prints.
  Pasted into `Operator`, it puts the control on the wrong qubit.
- **Drawing versus circuit.** `draw(reverse_bits=True)` changes the picture, and
  `reverse_bits()` changes the circuit. Use the first to read and the second
  only when another tool expects the other order.

A symmetric state hides each of these. In a GHZ state or a uniform spin chain,
qubit 0 and qubit 3 give the same counts, so a reversed index passes every
check. Test the order on a state that tells the qubits apart, like the X on
qubit 0 above, before you trust a result on one that does not.

The state is not enough: the observable must tell the qubits apart too. You
start a chain of four spins with only spin 0 flipped. Which of these comes out
wrong if your code reads the spins backwards?

1. The mean of $Z$ over the four spins.
2. The sum of $Z_i Z_(i + 1)$ over the three neighbour pairs.
3. The value of $Z$ on spin 0.

<details data-answer="3">
<summary>Result</summary>

The third. Read backwards, spin 0 gives $+ 1$ instead of $- 1$. The mean is $1 /
2$ and the sum over pairs is 1 in both directions, so neither can catch the
mistake.

</details>

```exercise
read-bitstring
prepare-011
prepare-index
prepare-index-fix
```

## Summary

- Diagrams: qubit 0 at the top.
- Integers: bit $k$ is worth $2^k$ (bit 0 is the least significant).
- Strings: bit 0 on the right.
- Statevector: index $x$ is $| x chevron.r$.
- `draw(reverse_bits=True)` only changes the drawing.
- Pauli labels and `tensor` follow the string: the rightmost factor is qubit 0.
- A wrong order raises no error. Check it on a state that tells the qubits
  apart.

To go further on your own:

- Work out `Operator(CXGate())` by hand and compare it with Qiskit's output; do
  the same with `qc.cx(1, 0)`.
- Prepare $| q_2 q_1 q_0 chevron.r = | 110 chevron.r$ with X gates and check it
  with `Statevector(qc).probabilities_dict()`.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/bit-ordering).
