# Project: the exact evolution

The Trotter curve from the last project step is an approximation. This step
computes the exact curve it approximates and finds how long the two agree: the
reference every later step, with noise or on hardware, is judged against.

You need the primitives, PUBs and exact simulation lessons of this unit.

## The exact curve

Four spins have $2^4 = 16$ amplitudes, so the matrix of $H$ fits in memory and
`scipy.linalg.expm` exponentiates it. One matrix $U = e^(- i H thin d t)$
advances the state by one time step, and applying it $k$ times reaches $t = k
dot d t$:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from scipy.linalg import expm

n, J, h, dt = 4, 1.0, 0.5, 0.25
H = SparsePauliOp.from_sparse_list(
    [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)],
    num_qubits=n,
)
M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)

U = expm(-1j * H.to_matrix() * dt)
psi = np.zeros(2**n, dtype=complex)
psi[0] = 1
exact = []
for _ in range(5):
    exact.append(float(np.real(psi.conj() @ M.to_matrix() @ psi)))
    psi = U @ psi
print(np.round(exact, 4))
```

```text
[1.     0.9705 0.8997 0.8241 0.7671]
```

## What the exact curve costs

`expm` builds a dense $2^n times 2^n$ matrix and exponentiates all of it. Every
two spins multiply the matrix by 16 and the work of `expm` by 64. Measured with
$d t = 0.25$:

| Spins | `expm` time | Dense matrix |
| ----- | ----------- | ------------ |
| 4     | < 0.01 s    | 4 KB         |
| 8     | 0.02 s      | 1 MB         |
| 10    | 0.56 s      | 17 MB        |
| 12    | 26 s        | 268 MB       |

At 14 spins the matrix alone is 4.3 GB. But $H$ is almost all zeros: each row
has at most $n + 1$ nonzero entries, one diagonal for the $Z Z$ terms and one
flipped bit for each $X$. `H.to_matrix(sparse=True)` keeps only those, and
`scipy.sparse.linalg.expm_multiply` applies $e^(- i H thin d t)$ to a vector
without ever forming the exponential. Measured for 40 steps:

| Spins | `expm_multiply`, 40 steps | Nonzeros of $H$ |
| ----- | ------------------------- | --------------- |
| 12    | 0.2 s                     | 53 248          |
| 16    | 5 s                       | 1 114 112       |
| 20    | 117 s                     | 22 020 096      |

The sparse route reaches 20 spins, where the dense matrix would need 18 TB. It
still pays for the $2^n$ amplitudes of the state, so each extra spin doubles the
work. That wall is where an exact reference ends and a quantum computer begins.

From the last two rows, estimate how many minutes 24 spins would take.

<details data-kind="number" data-answer="46" data-rel=".1">
<summary>Answer</summary>

About 46 minutes. Four more spins took $117 / 5 approx 23$ times longer, so the
next four take about $117 times 23.4 approx 2700$ s. The state alone is small,
$2^24$ complex numbers or 268 MB: time stops you before memory does.

</details>

## The Trotter curve as PUBs

The Estimator takes a list of PUBs, one circuit and observable per time step,
and runs them in one call:

```python
def trotter(k):
    qc = QuantumCircuit(n)
    for _ in range(k):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


result = StatevectorEstimator().run([(trotter(k), M) for k in range(5)]).result()
curve = [float(r.data.evs) for r in result]
print(np.round(curve, 4))
print(np.round(np.abs(np.array(curve) - exact), 4))
```

```text
[1.     0.9689 0.895  0.8173 0.7605]
[0.     0.0016 0.0048 0.0068 0.0067]
```

The error grows with time. Halve $d t$ and it shrinks, at the cost of twice the
steps.

## How long to trust a curve

To know how many steps to ask a QPU for, you need the instant at which a curve
drifts too far from the reference: the first time the difference exceeds a
tolerance. The same function judges the Trotter curve now and the noisy curve in
the noise unit.

The figure plots $|"Trotter" - "exact"|$ up to $t = 10$ with the tolerance as a
dashed line. Move $d t$ and watch the crossing move; move the tolerance and
watch whole stretches of curve become trustworthy.

```figure
trotter-validity
```

The first crossing is the validity time. Measured on the same chain up to $t =
10$:

| $d t$  | Largest error | Valid for tol 0.02 | Valid for tol 0.1 |
| ------ | ------------- | ------------------ | ----------------- |
| 0.5    | 0.1295        | $t = 0.5$          | $t = 8.5$         |
| 0.25   | 0.0348        | $t = 8.25$         | all of it         |
| 0.125  | 0.0087        | all of it          | all of it         |
| 0.0625 | 0.0022        | all of it          | all of it         |

Each halving of $d t$ cuts the largest error by 4: for this chain and this
observable, the error over a fixed time scales as $d t^2$. The validity time
does not change smoothly. At $d t = 0.5$ the error crosses 0.02 at the first
step, and at $d t = 0.25$ it stays below until $t = 8.25$.

**Calculate.** A circuit has 20 `cx` gates and each one goes wrong with
probability $p = 0.02$. What is the probability that no error happens?

<details data-kind="number" data-answer="0.668" data-rel=".02">
<summary>Answer</summary>

$( 1 - 0.02 )^20 = 0.98^20 approx 0.668$. Each noisy gate multiplies the
survival by $1 - p$, so a deeper Trotter circuit loses the exact curve sooner on
hardware than on a simulator.

</details>

## What goes wrong

**A missing factor of 2.** `rzz(θ)` is $e^(- i theta Z Z \/ 2)$ and `rx(θ)` is
$e^(- i theta X \/ 2)$, so one step of $H$ needs angles $2 J thin d t$ and $2 h
thin d t$. Drop the 2 and the circuit evolves for half the time. The curve still
starts at 1 and still looks smooth. Halving $d t$ tells the bug apart from
Trotter error:

```python
def largest_error(step, factor):
    count = round(10 / step)
    U = expm(-1j * H.to_matrix() * step)
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    reference = []
    for _ in range(count + 1):
        reference.append(np.real(psi.conj() @ M.to_matrix() @ psi))
        psi = U @ psi
    qc = QuantumCircuit(n)
    pubs = [(qc.copy(), M)]
    for _ in range(count):
        for i in range(n - 1):
            qc.rzz(factor * J * step, i, i + 1)
        for i in range(n):
            qc.rx(factor * h * step, i)
        pubs.append((qc.copy(), M))
    result = StatevectorEstimator().run(pubs).result()
    curve = np.array([float(r.data.evs) for r in result])
    return round(float(np.max(np.abs(curve - reference))), 4)


for step in [0.25, 0.125, 0.0625]:
    print(step, largest_error(step, 2), largest_error(step, 1))
```

```text
0.25 0.0348 0.3151
0.125 0.0087 0.3139
0.0625 0.0022 0.314
```

The correct circuit's error falls by 4 at each halving. The broken one stays at
0.31 whatever $d t$ is, because it converges to the wrong curve. An error that
does not shrink with $d t$ is a bug, not Trotter error.

**A dense matrix past 13 spins.** `H.to_matrix()` at 14 spins asks for 4.3 GB
before `expm` starts, and `expm` needs working copies on top. Use
`to_matrix(sparse=True)` and `expm_multiply` for anything past a dozen spins.

**Two curves on different time grids.** A reference computed with $d t = 0.25$
and a Trotter curve with $d t = 0.125$ have different lengths, and comparing
them index by index pairs $t = 0.25$ with $t = 0.5$. Compute the reference on
the same grid, or compare only the shared times.

```exercise
exact-curve
validity-time
sparse-curve
```

## Summary

- `expm(-1j * H.to_matrix() * dt)` gives the exact one-step evolution of a small
  chain; the dense matrix stops fitting past about 13 spins.
- `to_matrix(sparse=True)` with `expm_multiply` reached 20 spins in two minutes.
- The Estimator runs one PUB per time step in a single call.
- The Trotter error here falls by 4 when $d t$ halves. An error that does not
  shrink with $d t$ is a bug.
- The validity time marks up to when a curve follows its reference.
