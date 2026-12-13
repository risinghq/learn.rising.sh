# Application functions

Application functions take domain data and return domain solutions: molecules go
in, energies come out. There are eight in the catalog, and half of them are for
optimization. You will see what each one takes and write by hand, on your own
machine, the QUBO → Ising translation they hide.

You need to remember `SparsePauliOp` and the role of an Ising Hamiltonian.

## Eight application functions

| Function                      | Provider             | Domain                        |
| ----------------------------- | -------------------- | ----------------------------- |
| Iskay Quantum Optimizer       | Kipu Quantum         | QUBO / HUBO optimization      |
| Optimization Solver           | Q-CTRL               | binary optimization           |
| Parity Twine Optimizer        | ParityQC             | optimization with fewer gates |
| Constrained Quantum Optimizer | Aqarios              | constrained optimization      |
| Quantum Portfolio Optimizer   | Global Data Quantum  | finance                       |
| HI-VQE Chemistry              | Qunova               | chemistry                     |
| QUICK-PDE                     | ColibriTD            | differential equations        |
| Singularity                   | Multiverse Computing | classification                |

## Optimization

Four optimizers:

- **Iskay**, from Kipu, uses the bf-DCQO algorithm, which is not variational:
  counterdiabatic terms that compress the circuit, a bias field that updates at
  each iteration, and a classical local search at the end. It accepts quadratic
  and higher-order problems, HUBO.
- **Optimization Solver**, from Q-CTRL, accepts a polynomial objective function,
  a `networkx` graph or a `SparsePauliOp`, and automates everything, error
  suppression included; for example, max-cut on a 156-node graph.
- **Parity Twine** uses the parity architecture to implement non-local
  interactions without SWAP gates, reducing the depth of QAOA.
- **Constrained Quantum Optimizer**, from Aqarios, solves problems with
  constraints given as LP or MPS files: it enforces one-hot constraints with XY
  mixers, instead of penalties. Discrete variables only.

```python no-run
iskay = catalog.load("kipu-quantum/iskay-quantum-optimizer")
solver = catalog.load("q-ctrl/optimization-solver")
job = solver.run(problem=problem_as_str, problem_type="maxcut", backend_name="ibm_fez")

twine = catalog.load("parityqc/parity-twine-optimizer")
job = twine.run(
    problem={"()": 3, "(0,)": 1, "(0, 1)": 2, "(1, 2)": -1},
    variable_type="binary",
    backend_name="ibm_fez",
)

aqarios = catalog.load("aqarios/constrained-quantum-optimizer")
job = aqarios.run(problem=lp_str, backend_name="ibm_fez", options=options)
```

## Finance

The Quantum Portfolio Optimizer solves dynamic portfolio optimization:
periodically redistributing an investment among several assets to maximize
return and minimize risk. It formulates the problem as a QUBO, converts it into
an Ising Hamiltonian and solves it with VQE:

asset prices → QUBO → Ising → VQE → optimal portfolio.

### Before counting qubits, bet

Each investment decision is encoded with several qubits. In the guide's example
there are 7 assets, 4 time steps and 4 resolution qubits for each decision. How
many qubits does the whole problem need?

<details>
<summary>Result</summary>

$$7\ \text{assets}\times 4\ \text{steps}\times 4\ \text{qubits}=112\ \text{qubits}$$

They multiply, they do not add: each asset at each time step is a decision that
costs 4 qubits.

</details>

## Chemistry and differential equations

HI-VQE, from Qunova, estimates the ground state of molecules: the quantum
circuit finds the most relevant electronic configurations, and the Hamiltonian
is diagonalized classically in that subspace, which is refined at each
iteration. It takes the geometry of the molecule.

QUICK-PDE, from ColibriTD, solves partial differential equations with a
variational algorithm: it encodes the solution as a combination of Chebyshev
polynomials, $2^n$ coefficients for $n$ qubits. It includes fluid dynamics
cases, such as the Burgers equation $\frac{\partial u}{\partial
t}+u\frac{\partial u}{\partial x}=0$, and materials dynamics cases.

```python no-run
hivqe = catalog.load("qunova/hivqe-chemistry")
job = hivqe.run(geometry=geometry, backend_name="ibm_marrakesh", max_states=2000)

quick = catalog.load("colibritd/quick-pde")
job = quick.run(use_case="CFD_BURGER", physical_parameters={"a": 1.0, "b": 0.0})
```

## Machine learning

Singularity, from Multiverse Computing, is a hybrid ensemble classifier: it
trains many classifiers classically, such as decision trees or nearest
neighbors, and uses quantum optimization to choose the most diverse combination
that generalizes best. The number of qubits only limits the size of the ensemble
of classifiers, not the size of the dataset, which can have millions of
examples. You use it with actions:

```python no-run
singularity = catalog.load("multiverse/singularity")
singularity.run(
    action="create",
    name="my_classifier",
    num_learners=10,
    learners_types=["DecisionTreeClassifier", "KNeighborsClassifier"],
    learners_proportions=[0.5, 0.5],
)
singularity.run(action="fit", name="my_classifier", X="X_train.npy", y="y_train.npy")
singularity.run(action="predict", name="my_classifier", X="X_test.npy")
```

## A QUBO by hand

What the optimizers hide can be written in a few lines. A QUBO is a dictionary
of terms: the key names the variables that are multiplied and the value is the
coefficient. In the Parity Twine format the keys are text: `"()"` for the
constant term, `"(i,)"` for $x_i$ and `"(i, j)"` for $x_i x_j$.

For max-cut, each edge $(i, j)$ adds $2 x_i x_j - x_i - x_j$: it is $-1$ if the
endpoints are on different sides and $0$ if they are on the same side.
Minimizing the energy maximizes the cut edges. On a square of four nodes:

```python
import ast
import itertools
import math

import numpy as np
from qiskit.quantum_info import SparsePauliOp

edges = [(0, 1), (1, 2), (2, 3), (0, 3)]
n = 4
qubo = {"()": 0.0}
for i, j in edges:
    qubo[f"({i},)"] = qubo.get(f"({i},)", 0.0) - 1
    qubo[f"({j},)"] = qubo.get(f"({j},)", 0.0) - 1
    qubo[f"({i}, {j})"] = 2.0
print(qubo)


def energy(qubo, x):
    return sum(c * math.prod(x[i] for i in ast.literal_eval(k)) for k, c in qubo.items())


best = min(itertools.product([0, 1], repeat=n), key=lambda x: energy(qubo, x))
print("best cut:", best, "| energy", energy(qubo, best))
```

```text
{'()': 0.0, '(0,)': -2.0, '(1,)': -2.0, '(0, 1)': 2.0, '(2,)': -2.0, '(1, 2)': 2.0, '(3,)': -2.0, '(2, 3)': 2.0, '(0, 3)': 2.0}
best cut: (0, 1, 0, 1) | energy -4.0
```

To go from QUBO to Ising, replace each binary variable with $x_i = (1 - Z_i)/2$:
a linear term splits into the constant and a $Z_i$, and a quadratic term splits
into the constant, two $Z$ and a $ZZ$. The resulting Hamiltonian has exactly the
QUBO energies as eigenvalues.

```python
def qubo_to_ising(qubo, n):
    constant = 0.0
    weights = {}
    for key, c in qubo.items():
        qs = ast.literal_eval(key)
        if len(qs) == 0:
            constant += c
        elif len(qs) == 1:
            (i,) = qs
            constant += c / 2
            weights[(i,)] = weights.get((i,), 0) - c / 2
        else:
            i, j = qs
            constant += c / 4
            weights[(i,)] = weights.get((i,), 0) - c / 4
            weights[(j,)] = weights.get((j,), 0) - c / 4
            weights[(i, j)] = weights.get((i, j), 0) + c / 4
    ops = [("Z" * len(q), list(q), float(w)) for q, w in weights.items()]
    return SparsePauliOp.from_sparse_list(ops, num_qubits=n), constant


H, constant = qubo_to_ising(qubo, n)
print(H.simplify())
print("constant:", constant)

diag = H.to_matrix().diagonal().real
x = (1, 0, 1, 0)
idx = sum(bit << i for i, bit in enumerate(x))
print("Ising energy of (1,0,1,0):", constant + diag[idx])
```

```text
SparsePauliOp(['IIZZ', 'IZZI', 'ZZII', 'ZIIZ'],
              coeffs=[0.5+0.j, 0.5+0.j, 0.5+0.j, 0.5+0.j])
constant: -2.0
Ising energy of (1,0,1,0): -4.0
```

The state $(1,0,1,0)$, the same cut, has energy $-4$ in the Hamiltonian: the
eigenvalues match the QUBO energies.

**Think.** You must assign shifts: each worker covers exactly one shift, a
one-hot constraint, and the problem is in an LP file. Which function fits best?

<details>
<summary>Answer</summary>

The Constrained Quantum Optimizer from Aqarios: it takes LP files and enforces
one-hot constraints natively with XY mixers. Singularity classifies; QUICK-PDE
solves differential equations.

</details>

## Your turn

Three transformations that application functions use: write the QUBO of a
max-cut and find the best cut, fix the penalty of a portfolio that must pick
exactly two assets, and write `qubo_to_ising`.

```exercise
max-cut
portfolio-penalty
qubo-ising
```

## Your project: milestone IX

Milestone nine migrates the spin chain project to the client-side primitives:
`Estimator` for the magnetization and `Sampler` for the counts, imported from
`qiskit_ibm_runtime.executor_estimator` and
`qiskit_ibm_runtime.executor_sampler`. You also package the experiment as an
importable `ising.py` module, so the final report can reuse it.

These exercises write the ideal reference curve, the measurement with the
client-side `Estimator` on `FakeManilaV2`, and the magnetization computed from
the `Sampler` counts. The practice recomputes what the earlier milestones did,
so it does not depend on them.

```exercise
milestone9-reference
milestone9-estimator
milestone9-counts
```

## To think about

- In the portfolio mission, a very small penalty gave a solution that broke the
  constraint. Why can the penalty not be just any number?
- An application function saves you from writing the circuit. What do you lose
  and what do you gain by using it instead of building your own flow with
  primitives?

## Summary

- Optimization: Iskay (Kipu), Optimization Solver (Q-CTRL), Parity Twine,
  Constrained Optimizer (Aqarios).
- Finance: Quantum Portfolio Optimizer (Global Data Quantum), with QUBO → Ising
  → VQE.
- Chemistry and physics: HI-VQE (Qunova), QUICK-PDE (ColibriTD).
- Machine learning: Singularity (Multiverse Computing), with actions `create`,
  `fit`, `predict`, `list`.
- A QUBO is a dictionary of terms; with $x_i = (1 - Z_i)/2$ it becomes an Ising
  Hamiltonian.

To go further on your own:

- Formulate a 4-node max-cut problem as a QUBO dictionary, in the Parity Twine
  format.
- Read the benchmarks section of Iskay and compare its gate count with standard
  QAOA.
- Original guides:
  [kipu-optimization](https://quantum.cloud.ibm.com/docs/en/guides/kipu-optimization),
  [multiverse-computing-singularity](https://quantum.cloud.ibm.com/docs/en/guides/multiverse-computing-singularity),
  [q-ctrl-optimization-solver](https://quantum.cloud.ibm.com/docs/en/guides/q-ctrl-optimization-solver),
  [global-data-quantum-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/global-data-quantum-optimizer),
  [colibritd-pde](https://quantum.cloud.ibm.com/docs/en/guides/colibritd-pde),
  [qunova-chemistry](https://quantum.cloud.ibm.com/docs/en/guides/qunova-chemistry),
  [aqarios-constrained-quantum-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/aqarios-constrained-quantum-optimizer)
  and
  [parity-twine-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/parity-twine-optimizer).
