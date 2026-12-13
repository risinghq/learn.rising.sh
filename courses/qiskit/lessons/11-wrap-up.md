# Unit wrap-up: operators and observables

You review what you saw in these lessons and write the last function of the
project: the magnetization curve of the spin chain.

You need milestone 2 from the previous lesson: the Hamiltonian, the Trotter step
and the magnetization.

## Review

Three quick questions on what you saw in the unit.

**Think.** You run this circuit with a Sampler. Which bit string comes out?

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.x(2)
qc.measure_all()
```

<details>
<summary>Answer</summary>

`100`. The X acts on qubit 2, the most significant bit: strings are written with
qubit 0 on the right.

</details>

**Compute.** How many parameters does `n_local(4, "ry", "cz", reps=2)` have?

<details>
<summary>Answer</summary>

12: with `reps=2` there are three rotation layers, one more than the
repetitions, and each one carries one angle for each of the 4 qubits: $3 \cdot
4 = 12$.

</details>

**Compute.** The magnetization of 4 spins is the average of their $Z$ operators.
If every term has the same coefficient, what is it?

<details>
<summary>Answer</summary>

$1/4 = 0.25$. An average of four terms puts $1/4$ on each. With that
coefficient, all spins in $|0\rangle$ give $\langle M_Z \rangle = 1$.

</details>

## Saving a circuit with QPY

QPY is the Qiskit binary format for saving circuits. `qpy.dump` writes to any
file-like object, including an in-memory `BytesIO`, and `qpy.load` returns the
list of saved circuits:

```python
import io

from qiskit import qpy
from qiskit.circuit.library import n_local

circuit = n_local(4, "ry", "cz", reps=2)
file = io.BytesIO()
qpy.dump(circuit, file)
file.seek(0)
print(qpy.load(file)[0] == circuit)
```

```text
True
```

**Think.** What does `qpy.load` return?

<details>
<summary>Answer</summary>

A list of circuits. That is why the code takes element `[0]` before comparing.

</details>

## The chain curve

One last function of the Ising project is left: `trotter_curve`. You already
have the Trotter circuit and the magnetization from the earlier lessons. The
curve is the magnetization at each instant, from step 0 to the last: a list of
$K + 1$ numbers, where point $k$ is $\langle M_Z \rangle$ at time $k \cdot dt$.

For each point you build the state of $k$ steps and compute the expectation
value:

```python
from qiskit.quantum_info import SparsePauliOp, Statevector


def step(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        qc.compose(step(n, J, h, dt), inplace=True)
    return qc


def magnetization(n):
    terms = [("Z", [i], 1 / n) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


state = Statevector(trotter(2, 1.0, 0.5, 0.1, 3))
print(state.expectation_value(magnetization(2)).real)
```

```text
0.9565146771244303
```

`Statevector` takes the circuit directly and `expectation_value` returns a
complex number: the real part is the value you want. Your function gathers these
points for $k = 0, \dots, K$ and is compared with the exact evolution of the
chain: if your curve follows it, the circuit does what it should.

## Your turn

One exercise: write `trotter_curve`, the list of expectation values of the
magnetization at the times $k \cdot dt$.

```exercise
trotter-curve
```

## To think about

- Point $k = 0$ also counts in the curve. What must it always equal, and why?
- With $h = 0$ the magnetization stays at 1. What does that tell you about the
  Trotter circuit?

## Summary

- Qubit 0 is the rightmost bit of each string.
- N-local circuits have one more rotation layer than repetitions.
- An average observable carries $1/n$ on each term.
- `qpy.dump` and `qpy.load` save a circuit, also in memory.

To go further on your own:

- Plot the curve of `trotter_curve` next to the exact one for $n = 6$ and $dt =
  0.3$. From which step do they separate?
