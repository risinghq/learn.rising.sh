# Project: the spin chain

In the first project step you simulated two spins for one time step. This step
grows the model to a chain of $n$ spins and follows its magnetization over many
steps: the curve the rest of the course tries to reproduce on hardware.

You need the operators, observables and visualization lessons of this unit.

## The chain Hamiltonian

For an open chain of $n$ spins the Hamiltonian is

$$
H = J sum_(i = 0)^(n - 2) Z_i Z_(i + 1) + h sum_(i = 0)^(n - 1) X_i
$$

`SparsePauliOp.from_sparse_list` builds it from triples that follow the formula:
one `("ZZ", [i, i + 1], J)` for each pair of neighbors and one `("X", [i], h)`
for each spin. The magnetization is an observable of the same kind, $M_Z = 1/n
sum_i Z_i$, with $1 / n$ on each term.

## Many Trotter steps

One step puts an `rzz` on each bond and an `rx` on each spin. Evolving to time
$k dot d t$ composes the step $k$ times, and `Statevector` gives the
magnetization of the result:

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector


def step(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def magnetization(n):
    terms = [("Z", [i], 1 / n) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


qc = QuantumCircuit(4)
for _ in range(3):
    qc.compose(step(4, 1.0, 0.5, 0.1), inplace=True)
print(Statevector(qc).expectation_value(magnetization(4)).real)
print(qc.count_ops())
```

```text
0.958186010383298
OrderedDict({'rx': 12, 'rzz': 9})
```

`expectation_value` returns a complex number; the real part is the value. The
circuit grows linearly with the steps: three steps of four spins hold 9 `rzz`
and 12 `rx`. On hardware every `rzz` costs two-qubit gates, which is why the
transpile unit counts depth.

## The curve

The project curve is $M_Z$ after 0, 1, ..., $K$ steps from $| 0 ... 0
chevron.r$: $K + 1$ numbers, and the first is always 1. The Trotter step is an
approximation that improves when $d t$ is small. Move the slider to see the
Trotter curve separate from the exact one as $d t$ grows:

```figure
trotter-error
```

## Save the circuit

QPY is the Qiskit binary format for circuits. `qpy.dump` writes to any file-like
object, including an in-memory `BytesIO`, and `qpy.load` returns the list of
saved circuits. Later steps can reload the chain instead of rebuilding it:

```python
import io

from qiskit import qpy

file = io.BytesIO()
qpy.dump(qc, file)
file.seek(0)
print(qpy.load(file)[0] == qc)
```

```text
True
```

```exercise
chain-hamiltonian
trotter-circuit
trotter-curve
```

## To think about

- Point $k = 0$ also counts in the curve. What must it always equal, and why?
- With $h = 0$ the magnetization stays at 1. What does that tell you about the
  Trotter circuit?

## Summary

- The chain Hamiltonian has one `ZZ` term per bond and one `X` term per spin.
- The magnetization carries $1 / n$ on each `Z` term.
- The Trotter circuit composes one step per time increment; it grows linearly
  with the steps.
- `qpy.dump` and `qpy.load` save a circuit, also in memory.

To go further on your own:

- Plot your curve next to the exact one for $n = 6$ and $d t = 0.3$. From which
  step do they separate?
