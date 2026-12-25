# Qiskit addons

Addons are Qiskit packages that solve one stage of the pattern: map the problem,
optimize the circuit, learn and manage noise, or postprocess. They run on your
computer. Here you will generate a Hamiltonian with `qiskit-addon-utils` and
shorten a Trotter circuit with `qiskit-addon-obp`.

You need to remember `SparsePauliOp`, expectation values and transpilation by
levels.

## The map of the addons

They fall into six categories:

| Category                    | Addon               | What it does                                                      |
| --------------------------- | ------------------- | ----------------------------------------------------------------- |
| Map problems                | Optimization mapper | optimization problems → Ising Hamiltonians                        |
|                             | Qiskit Fermions     | fermionic systems → qubit operators and circuits                  |
|                             | AQC-Tensor          | approximate compilation → short, faithful circuits                |
|                             | MPF                 | reduces Trotter error by combining runs                           |
| Optimize circuits           | OBP                 | moves gates from the end of the circuit into the observable       |
|                             | Circuit cutting     | splits a circuit into pieces and recombines the results           |
| Learn noise models          | Noise learning      | characterization experiments and their analysis                   |
|                             | Shaded lightcones   | drops from the model the noise that barely affects the observable |
| Noise in expectation values | PNA                 | propagated noise absorption, from the noise unit                  |
|                             | Qiskit Mitigation   | your own mitigation flows with Samplomatic                        |
| Noise in sampling           | SQD                 | recovers configurations from the sampled bits                     |
|                             | M3                  | readout mitigation in a reduced subspace                          |
| Support tools               | Pauli propagation   | approximates operator evolution, the basis of PNA and SLC         |
|                             | qiskit-addon-utils  | generates problems, cuts circuits into layers                     |

The names are `qiskit-addon-*` packages that you install separately.

## Generate the problem with addon-utils

`qiskit-addon-utils` ships utilities that the other libraries use. Two of them
generate an XYZ Hamiltonian over a coupling map and its time evolution circuit.
Here, the transverse-field Ising model on a chain of six spins, and its
evolution with the Lie-Trotter formula in two steps:

```python
from qiskit.transpiler import CouplingMap
from qiskit.synthesis import LieTrotter
from qiskit_addon_utils.problem_generators import (
    generate_xyz_hamiltonian,
    generate_time_evolution_circuit,
)

coupling_map = CouplingMap.from_line(6, bidirectional=False)
H = generate_xyz_hamiltonian(
    coupling_map, coupling_constants=(0.0, 0.0, 1.0), ext_magnetic_field=(0.4, 0.0, 0.0)
)
print(H.num_qubits, len(H))

circuit = generate_time_evolution_circuit(H, synthesis=LieTrotter(reps=2), time=0.2)
print(circuit.decompose().count_ops())
```

```text
6 11
OrderedDict({'cx': 20, 'r': 12, 'rz': 10})
```

Eleven terms: five $Z Z$ interactions between neighbors and six $X$ fields, one
per spin. The two-step circuit already adds up to 20 `cx`.

## Backpropagate the observable

A long evolution circuit does not fit on the QPU, but to measure an expectation
value you do not need to run all of it. Observable backpropagation (OBP) cuts
the circuit into layers and absorbs the last ones into the observable. The
circuit gets shorter and the observable grows in Pauli terms, while the
expectation value is preserved.

`qiskit-addon-utils` cuts the circuit into layers with `slice_by_gate_types`,
and `qiskit-addon-obp` absorbs them with `backpropagate`. It returns the new
observable, the layers it could not absorb and metadata. `combine_slices`
rebuilds the short circuit.

### Before you absorb, bet

The six-spin chain with four steps has twelve layers. The magnetization
observable $M = ( 1 / n ) sum_i Z_i$ has 6 terms. If you absorb the last four
layers into the observable, how many terms will it have?

1. Fewer than 10.
2. About 60.
3. About 700.

<details data-answer="2">
<summary>Result</summary>

About 60 (exactly 64). Each absorbed layer multiplies the terms. Absorbing all
of them would reach 774. The slider below shows the full trade-off.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types
from qiskit_addon_obp import backpropagate

n = 6
circuit = QuantumCircuit(n)
for _ in range(4):
    for a in range(0, n - 1, 2):
        circuit.rzz(0.4, a, a + 1)
    for a in range(1, n - 1, 2):
        circuit.rzz(0.4, a, a + 1)
    for a in range(n):
        circuit.rx(0.2, a)

M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
layers = slice_by_gate_types(circuit)
obs, rest, meta = backpropagate(M, layers[-4:])
short = combine_slices(layers[:-4] + list(rest), include_barriers=False)

value = lambda c, o: Statevector(c).expectation_value(o).real
print("terms:", len(M), "->", len(obs))
print("depth:", circuit.depth(), "->", short.depth())
print(f"value: {value(circuit, M):.4f} {value(short, obs):.4f}")
```

```text
terms: 6 -> 64
depth: 12 -> 8
value: 0.8249 0.8249
```

Four layers less of circuit, in exchange for measuring 64 terms instead of 6.
The trade-off is always the same: circuit depth against observable size. The
slider shows how much the observable grows as you absorb each layer of this
chain.

```figure
backpropagation
```

When measuring the observable gets expensive, `backpropagate` accepts an
`operator_budget` that stops the absorption when it reaches a cap on terms. The
rest of the layers stay in the circuit.

```python
from qiskit_addon_obp.utils.simplify import OperatorBudget

obs, rest, meta = backpropagate(M, layers, operator_budget=OperatorBudget(max_paulis=100))
print("terms:", len(obs), "| unabsorbed layers:", len(rest))
```

```text
terms: 86 | unabsorbed layers: 7
```

## When to stop absorbing

A cap on terms is a guess. The number you want to make small is the error of the
result, and it has two parts. Device noise adds a bias, which shrinks with every
CZ you remove. Shots add a statistical error, which grows with the observable.

The QPU measures together the terms that share a basis on every qubit, so the
cost is the number of groups $G$, not of terms. Split $S$ shots equally between
the groups, and let $sigma_g^2$ be the variance of one shot in group $g$:

$$
"error" = sqrt("bias"^2 + G/S sum_g sigma_g^2)
$$

Here are both parts for the six-spin chain, with the noise of `FakeFez`:

```python
import math
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.primitives import EstimatorV2
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()
pm = generate_preset_pass_manager(2, backend=backend, seed_transpiler=1)
estimator = EstimatorV2.from_backend(backend, options={"run_options": {"seed_simulator": 1}})


def absorb(k):
    if k == 0:
        return circuit, M
    new, rest, _ = backpropagate(M, layers[-k:])
    return combine_slices(layers[:-k] + list(rest), include_barriers=False), new


def variance(state, group):
    square = (group @ group).simplify()
    return state.expectation_value(square).real - state.expectation_value(group).real ** 2


exact = value(circuit, M)
print(" k  cz  terms  groups    bias   4096 shots  65536 shots")
for k in (0, 2, 4, 6, 8, 10):
    short, obs = absorb(k)
    isa = pm.run(short)
    pub = (isa, obs.apply_layout(isa.layout))
    bias = float(estimator.run([pub], precision=0.002).result()[0].data.evs) - exact
    groups = obs.group_commuting(qubit_wise=True)
    total = len(groups) * sum(variance(Statevector(short), g) for g in groups)
    few, many = (math.hypot(bias, math.sqrt(total / shots)) for shots in (4096, 65536))
    cz = isa.count_ops()["cz"]
    print(f"{k:2} {cz:3} {len(obs):6} {len(groups):7} {bias:7.3f} {few:12.3f} {many:12.3f}")
```

```text
 k  cz  terms  groups    bias   4096 shots  65536 shots
 0  40      6       1  -0.040        0.040        0.040
 2  36     16       3  -0.035        0.036        0.036
 4  30     64      12  -0.030        0.032        0.030
 6  20    150      33  -0.020        0.028        0.021
 8  16    370      92  -0.016        0.037        0.018
10  10    615     165  -0.008        0.052        0.015
```

The bias falls all the way down the table. With 4096 shots the total error is
smallest at $k = 6$, and at $k = 10$ it is worse than with no OBP at all: 165
groups share the shots, about 25 each. With 65536 shots $k = 10$ wins. The best
cut depends on the shots you can pay for, so choose the shots first.

You move to a QPU with half the CZ error and keep the 4096 shots. Where is the
best cut now?

1. At fewer absorbed layers.
2. At the same $k = 6$.
3. At more absorbed layers.

<details data-answer="1">
<summary>Result</summary>

Fewer. Each CZ you remove now takes away half as much bias, while the extra
groups cost the same statistical error as before. Halve the bias column of the
table and $k = 4$ comes out ahead of $k = 6$.

</details>

### Drop the smallest terms

Many of those terms have tiny coefficients. `truncation_error_budget` lets
`backpropagate` drop them, up to a total error you accept:

```python
from qiskit_addon_obp.utils.truncating import setup_budget

for budget in (0, 0.001, 0.01, 0.05):
    cap = setup_budget(max_error_total=budget) if budget else None
    obs, rest, _ = backpropagate(M, layers[-8:], truncation_error_budget=cap)
    short = combine_slices(layers[:-8] + list(rest), include_barriers=False)
    groups = obs.group_commuting(qubit_wise=True)
    error = abs(value(short, obs) - exact)
    print(f"budget {budget}: {len(obs)} terms, {len(groups)} groups, error {error:.4f}")
```

```text
budget 0: 370 terms, 92 groups, error 0.0000
budget 0.001: 160 terms, 48 groups, error 0.0001
budget 0.01: 98 terms, 27 groups, error 0.0001
budget 0.05: 66 terms, 15 groups, error 0.0027
```

A budget of 0.01 cuts the groups from 92 to 27 and moves the value by 0.0001,
far below the bias of 0.016 that the noise leaves. The budget is an upper bound,
and the real error is usually much smaller.

**Think.** Your time evolution circuit is too deep for the QPU and you only need
an expectation value of one observable. Which addon shortens it?

<details data-kind="written" data-id="shorten-evolution">
<summary>Answer</summary>

OBP. It moves the last layers of the circuit into the observable, without
changing the expectation value. Circuit cutting would split the circuit, but it
helps when the circuit does not fit in width, not only in depth.

- OBP (operator backpropagation) is the addon that shortens it.
- It moves the last layers into the observable and keeps the expectation value.
- Circuit cutting helps with width, not only with depth.

</details>

## What goes wrong

- **You drop the layers that came back.** With `max_paulis=100`, seven layers
  return unabsorbed. Put them at the end of the short circuit and the value is
  0.8249. Forget them and it is 0.9299, with no error message.
- **You budget terms and pay for groups.** 64 terms here are 12 measurements,
  and 370 are 92. Count `group_commuting(qubit_wise=True)` before you choose a
  cut.
- **You keep the shots fixed while the observable grows.** The bias improves and
  the answer gets worse, as in the 4096-shot column. Compare total errors.
- **You pass an empty list of layers.** `layers[-k:]` with `k = 0` is the whole
  circuit, not nothing, and `backpropagate(M, [])` raises an `IndexError`. Treat
  $k = 0$ apart.

```exercise
backpropagate-observable
operator-budget
best-layers
stop-absorbing
```

## Summary

- To map: Optimization mapper, Qiskit Fermions, AQC-Tensor, MPF.
- To optimize: OBP and circuit cutting.
- For noise: noise learning, PNA, Qiskit Mitigation, SQD, M3.
- For support: `qiskit-addon-utils` and Pauli propagation.
- `backpropagate` moves the final layers into the observable: less depth, more
  terms, same value.
- `OperatorBudget(max_paulis=...)` caps the observable. The rest of the layers
  stay in the circuit.
- The best cut minimizes the noise bias and the shot error together, so it
  depends on the shots. Measurement groups set the cost, not terms.
- `truncation_error_budget` drops small terms up to an error you accept.

To go further on your own:

- Absorb the layers of an eight-step Trotter circuit and measure how many terms
  the observable has at each step.
- Work through the
  [SQD](https://quantum.cloud.ibm.com/docs/en/addons/qiskit-addon-sqd) tutorials
  for a small molecule.
- Original guide: [addons](https://quantum.cloud.ibm.com/docs/en/guides/addons).
