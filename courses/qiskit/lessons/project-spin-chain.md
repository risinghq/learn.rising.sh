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

## What the chain costs

Two spins hid their cost: the transpiler multiplied five steps into one
two-qubit unitary and rebuilt it with 2 CZ. A chain cannot be collapsed that
way, because no rule rebuilds a ten-qubit unitary from a few gates. Transpile
five steps for FakeFez and count:

```python
from qiskit import transpile
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()


def two_qubit_cost(circuit):
    isa = transpile(
        circuit,
        backend,
        optimization_level=2,
        initial_layout=list(range(circuit.num_qubits)),
        seed_transpiler=1,
    )
    layers = isa.depth(lambda gate: gate.operation.num_qubits == 2)
    return isa.count_ops()["cz"], layers


def evolve(make_step, n, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        qc.compose(make_step(n, 1.0, 0.5, 0.1), inplace=True)
    return qc


for n in (4, 10):
    print(n, two_qubit_cost(evolve(step, n, 5)))
```

```text
4 (30, 22)
10 (90, 34)
```

Each `rzz` costs 2 CZ, so a step costs $2 (n - 1)$: 6 at four spins, 18 at ten,
and level 2 removes none of them. The second number counts the CZ layers, the
time the chip spends on them. It grows with the chain because `step` puts the
bonds in order: bond 1–2 waits for bond 0–1, since both touch qubit 1.

Bonds that share no qubit can run at the same time. Put the even bonds first and
the odd bonds second, and every step needs two layers of `rzz` whatever the
length:

```python
def layered_step(n, J, h, dt):
    qc = QuantumCircuit(n)
    for first in (0, 1):
        for i in range(first, n - 1, 2):
            qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


for n in (4, 10):
    print(n, two_qubit_cost(evolve(layered_step, n, 5)))
print(Statevector(evolve(step, 10, 5)).equiv(Statevector(evolve(layered_step, 10, 5))))
```

```text
4 (30, 20)
10 (90, 20)
True
```

The `ZZ` terms commute with each other, so the order changes no amplitude. The
gate count stays at 90 and the layers fall from 34 to 20.

Close the chain into a ring of 5 spins, where the last also couples to the
first. How many layers of `rzz` does a step need now?

<details data-kind="number" data-answer="3">
<summary>Answer</summary>

Three. The ring has 5 bonds, and one layer holds at most 2 of them, since each
bond uses two of the 5 spins. Two layers hold 4 bonds, so one is left over. A
ring with an even number of spins still needs only two.

</details>

The order saves time but not gates, and every CZ fails with some probability. At
the median FakeFez error of 0.39%, a run of $r$ steps survives its gates with
probability $0.9961^(2 (n - 1) r)$. It is right only when it survives and the
Trotter state is right, so the error is $1 - (1 - epsilon_T) (1 - epsilon_g)$.
Pick a length and watch the minimum:

```figure
chain-budget
```

With $J = 1$, $h = 0.5$ and time 2, the best is 6 steps for every length from
four spins up. What moves is the floor: 19% wrong at four spins, 29% at six, 37%
at eight and 44% at ten. At ten spins and 30 steps, 540 CZ leave the run right
12% of the time. A longer chain does not need more steps; it pays more for each
one, and the transpile and error-mitigation units exist to lower that price.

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

## What goes wrong

`compose` returns a new circuit unless you pass `inplace=True`. Without it the
loop builds three steps and throws each away:

```python
broken = QuantumCircuit(4)
for _ in range(3):
    broken.compose(step(4, 1.0, 0.5, 0.1))
print(Statevector(broken).expectation_value(magnetization(4)).real)
```

```text
1.0
```

- **An empty circuit.** A magnetization of exactly 1.0 after several steps means
  nothing ran. Write `qc.compose(s, inplace=True)` or `qc = qc.compose(s)`.
- **Half the angle.** `rzz(theta)` applies $e^(-i theta Z Z / 2)$, so the angle
  for $e^(-i J d t Z Z)$ is $2 J d t$, and `rx` works the same way. Without the
  2 in both gates the circuit simulates half the time, and the curve looks
  smooth and plausible.
- **A missing `num_qubits`.** `from_sparse_list` cannot guess the width from the
  terms. Without `num_qubits` it raises an error, and a wrong width makes the
  observable and the circuit disagree.
- **Bonds in order.** The sequential step is correct but its CZ layers grow with
  the chain: 34 against 20 at ten spins. On a chip, idle qubits decay while they
  wait.
- **More steps on a chip.** On a simulator more steps always help. At 0.39% per
  CZ, ten spins are wrong 44% of the time at 6 steps and 88% at 30.
- **A chain too large for `Statevector`.** The state of $n$ spins holds $2^n$
  amplitudes: 16 KiB at ten spins, 16 GiB at thirty. Past about 25 spins the
  exact curve needs another method.

```exercise
chain-hamiltonian
trotter-circuit
trotter-curve
step-budget
```

## Summary

- The chain Hamiltonian has one `ZZ` term per bond and one `X` term per spin.
- The magnetization carries $1 / n$ on each `Z` term.
- The Trotter circuit composes one step per time increment; it grows linearly
  with the steps.
- A step costs $2 (n - 1)$ CZ on a chip. Even bonds before odd bonds hold its
  depth at two layers of `rzz`.
- The gate error grows with the steps and the Trotter error falls, so a chip has
  a best step count.
- `qpy.dump` and `qpy.load` save a circuit, also in memory.

To go further on your own:

- Plot your curve next to the exact one for $n = 6$ and $d t = 0.3$. From which
  step do they separate?
