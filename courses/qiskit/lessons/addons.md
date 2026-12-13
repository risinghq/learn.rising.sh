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

Eleven terms: five $ZZ$ interactions between neighbors and six $X$ fields, one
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
observable $M = (1/n)\sum_i Z_i$ has 6 terms. If you absorb the last four layers
into the observable, how many terms will it have: fewer than 10, about 60 or
about 700?

<details>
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
addons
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

**Think.** Your time evolution circuit is too deep for the QPU and you only need
an expectation value of one observable. Which addon shortens it?

<details>
<summary>Answer</summary>

OBP. It moves the last layers of the circuit into the observable, without
changing the expectation value. Circuit cutting would split the circuit, but it
helps when the circuit does not fit in width, not only in depth.

</details>

## Your turn

Three exercises with OBP, run locally: absorb layers and measure the effect, set
a term budget with `OperatorBudget`, and find the largest number of layers that
fits in a limit.

```exercise
backpropagate-observable
operator-budget
best-layers
```

## Your project: milestone 8

Your spin chain is the circuit OBP was made for: a deep Trotter evolution and
one observable, the magnetization. This milestone compares the exact evolution
with the Trotter chain, absorbs its last layers into the magnetization up to a
limit of terms and a maximum depth, and caps the observable with
`OperatorBudget`. The practice recomputes what the earlier milestones did, so it
does not depend on them.

```exercise
milestone8-start
milestone8-absorb
milestone8-savings
```

## To think about

- OBP moves the cost from the circuit to the observable. When would absorbing
  more layers stop paying off?
- Your observable has a single $Z$ term on one qubit. Do you think OBP would
  grow as fast as with the average magnetization? Why?

## Summary

- To map: Optimization mapper, Qiskit Fermions, AQC-Tensor, MPF.
- To optimize: OBP and circuit cutting.
- For noise: noise learning, PNA, Qiskit Mitigation, SQD, M3.
- For support: `qiskit-addon-utils` and Pauli propagation.
- `backpropagate` moves the final layers into the observable: less depth, more
  terms, same value.
- `OperatorBudget(max_paulis=...)` caps the observable. The rest of the layers
  stay in the circuit.

To go further on your own:

- Absorb the layers of an eight-step Trotter circuit and measure how many terms
  the observable has at each step.
- Work through the
  [SQD](https://quantum.cloud.ibm.com/docs/en/addons/qiskit-addon-sqd) tutorials
  for a small molecule.
- Original guide: [addons](https://quantum.cloud.ibm.com/docs/en/guides/addons).
