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

This only works while the matrix fits: 30 spins would need $2^30 times 2^30$
entries. The exact curve is a check for small chains, and the reason the project
needs a quantum computer for large ones.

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

**Calculate.** A circuit has 20 `cx` gates and each one goes wrong with
probability $p = 0.02$. What is the probability that no error happens?

<details>
<summary>Answer</summary>

$( 1 - 0.02 )^20 = 0.98^20 approx 0.668$. Each noisy gate multiplies the
survival by $1 - p$, so a deeper Trotter circuit loses the exact curve sooner on
hardware than on a simulator.

</details>

```exercise
exact-curve
validity-time
```

## To think about

- On the same curve, does a tolerance of 0.02 or one of 0.1 last more steps?
  Which tolerance would you choose for the experiment?
- The exact curve needs $2^n$ amplitudes. Up to how many spins can your machine
  compute it?

## Summary

- `expm(-1j * H.to_matrix() * dt)` gives the exact one-step evolution of a small
  chain.
- The Estimator runs one PUB per time step in a single call.
- The Trotter error grows with time and shrinks with $d t$.
- The validity time marks up to when a curve follows its reference.
