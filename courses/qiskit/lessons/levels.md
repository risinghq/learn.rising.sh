# Optimization levels and parameters

The optimization level controls how much effort the transpiler spends. Here are
the four levels, the parameters that tune the result and a way to compare
configurations with data.

You need the previous lesson: the six stages and `generate_preset_pass_manager`.

## The four levels

| Level      | What it does                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------- |
| 0 · none   | translation + `TrivialLayout` + the SWAPs needed, no optimization; for characterizing hardware |
| 1 · light  | Trivial → VF2/Sabre · `InverseCancellation` · one-qubit gates                                  |
| 2 · medium | `ConsolidateBlocks` + `TwoQubitPeepholeOptimization` · `CommutativeCancellation` (**default**) |
| 3 · high   | those of level 2, all in a loop until the minimum · `VF2PostLayout` again at the end           |

Level 0 is for when you want to run exactly what you wrote. From level 2 the
transpiler consolidates two-qubit blocks and re-synthesizes them with the KAK
decomposition. It also removes gates that cannot change the result, such as
those equivalent to the identity or diagonal ones right before a measurement.
Level 3 repeats the optimization until its best point. `VF2PostLayout` improves
the layout after routing from level 1. Level 3 applies it once more at the end.

You do not have to take the default on faith. You can read it from the function
itself:

```python
import inspect
from qiskit.transpiler import generate_preset_pass_manager

print(inspect.signature(generate_preset_pass_manager).parameters["optimization_level"].default)
```

```text
2
```

## The levels in action

Two-qubit gates are the largest source of error, so counting them is a good
quality measure. The test circuit is a random two-qubit unitary followed by a
SWAP, on `FakeSherbrooke`, whose two-qubit gate is the ECR.

### Before you run it, bet

A SWAP costs three two-qubit gates, and a random two-qubit unitary costs up to
three. With `optimization_level=3`, how many `ecr` gates does the result have?

<details>
<summary>Result</summary>

3. Levels 0 and 1 give 6: the unitary and the SWAP are translated separately,
   three each. Levels 2 and 3 merge them into a single two-qubit block, and any
   two-qubit unitary can be built with at most three entangling gates. The
   numbers can vary a little between machines. What does not change is the limit
   of three at levels 2 and 3.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.quantum_info import random_unitary
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

UU = random_unitary(4, seed=12345)
qc = QuantumCircuit(2)
qc.append(UnitaryGate(UU), range(2))
qc.swap(0, 1)
backend = FakeSherbrooke()
for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=12345)
    print(level, pm.run(qc).count_ops()["ecr"])
```

Going up a level does not always change something, but here it does.

## Approximation degree

You can go further. `approximation_degree` says how closely the circuit must
match the original: 1, the default, is exact. Smaller values allow
approximation.

```python
pm = generate_preset_pass_manager(
    optimization_level=3, approximation_degree=0.99, backend=backend, seed_transpiler=12345
)
print(pm.run(qc).count_ops()["ecr"])
```

With this unitary and a degree of 0.99, level 3 uses only two ECRs. The fidelity
of that synthesis drops to 0.992. You introduce a small error in exchange for
one noisy gate less, which on real hardware can cost more. This technique was
used to raise the quantum volume of IBM machines.

## Seed and initial layout

`seed_transpiler` fixes the seed of the random parts: same seed, same result.

`initial_layout` fixes which physical qubits to use at the start. It can be a
`Layout` object or just a list: element `i` is the physical qubit of virtual
qubit `i`. Careful: the final layout can differ from the initial one, because
the transpiler can permute qubits with SWAPs.

```python
pm = generate_preset_pass_manager(1, backend=backend, initial_layout=[5, 6])
isa = pm.run(qc)
print(isa.layout.initial_index_layout()[:2])
```

```text
[5, 6]
```

To choose good qubits, `plot_error_map(backend)` draws the chip with its errors.
It needs seaborn (`pip install seaborn`) and, on some chips, Graphviz.

### How far a seed moves the result

Layout and routing are randomized, so the seed is part of the result. The figure
shows an eight-qubit QFT transpiled for `FakeFez` with forty seeds at each
level. Each dot is one seed. Move the slider to try more seeds and watch the
best one.

```figure
seed-spread
```

At level 2 the forty seeds range from 85 to 106 CZs. That spread of 21 gates is
far larger than the gap between levels 2 and 3, whose best seeds tie at 85.
Level 3 spends its extra time optimizing one routed circuit. It does not try
more layouts, so it cannot fix a bad seed.

A transpile at level 2 takes about 17 ms here. Twenty seeds cost a third of a
second, and the best of them saves up to 21 CZs against an unlucky seed. At
0.39% per CZ, 21 CZs fail about 8% of runs.

## Methods for each stage

The parameters that end in `method` choose what each stage does:
`layout_method`, `routing_method`, `translation_method`, `scheduling_method`,
`init_method` and `optimization_method`. Also, `unitary_synthesis_method` and
`hls_config` control synthesis. Each accepts the name of an installed method,
your own or one from a plugin.

```python
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

print(list_stage_plugins("layout"))
print(list_stage_plugins("routing"))
print(list_stage_plugins("scheduling"))
```

```text
['default', 'dense', 'sabre', 'trivial']
['basic', 'default', 'lookahead', 'none', 'sabre']
['alap', 'asap', 'default']
```

## All the parameters

The parameters fall into two classes. Those that describe the target: `backend`
or `target`, which already carry everything, or their loose pieces:
`basis_gates`, `coupling_map`, `dt`. And those that influence how the transpiler
works: the stage methods, `initial_layout`, `approximation_degree`,
`seed_transpiler`, `hls_config`, `qubits_initially_zero`.

```python
generate_preset_pass_manager(
    optimization_level=1,
    backend=None,
    target=None,
    basis_gates=None,
    coupling_map=None,
    initial_layout=None,
    layout_method=None,
    routing_method=None,
    translation_method=None,
    scheduling_method=None,
    approximation_degree=1.0,
    seed_transpiler=None,
    unitary_synthesis_method="default",
    unitary_synthesis_plugin_config=None,
    hls_config=None,
    init_method=None,
    optimization_method=None,
    dt=None,
    qubits_initially_zero=True,
)
```

If memory fails, you can print the real signature:

```python
params = inspect.signature(generate_preset_pass_manager).parameters
print([p for p in params if not p.startswith("_")])
```

```text
['optimization_level', 'backend', 'target', 'basis_gates', 'coupling_map', 'initial_layout', 'layout_method', 'routing_method', 'translation_method', 'scheduling_method', 'approximation_degree', 'seed_transpiler', 'unitary_synthesis_method', 'unitary_synthesis_plugin_config', 'hls_config', 'init_method', 'optimization_method', 'dt', 'qubits_initially_zero']
```

An important rule: what you set by hand, the transpiler does not change.

**Think.** With this call, which coupling map does the transpiler use?

```python
generate_preset_pass_manager(1, backend=backend, coupling_map=[[0, 1], [1, 2]])
```

<details data-kind="written" data-id="explicit-coupling-map">
<summary>Answer</summary>

The line 0-1-2 that you gave. An explicit argument such as `coupling_map`
overrides what the backend carries, and Qiskit warns you with a `UserWarning`:
the backend's durations and errors are lost.

- Says it uses the line 0-1-2 you passed.
- Says an explicit argument overrides the backend's map.
- Mentions the `UserWarning` and the lost durations and errors.

</details>

## Comparing configurations

How do you know which configuration is better? By running and comparing with the
ideal result. The example is Grover's algorithm with an oracle that marks $| 111
chevron.r$, which ideally comes out with probability $0.78$.

Transpiled for `FakeTorino`, level 0 needs about twenty CZs and level 3 about a
dozen. The third version adds dynamical decoupling on top of level 3.

```python
from qiskit.circuit.library import grover_operator, DiagonalGate, XGate
from qiskit.quantum_info import Statevector
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit_ibm_runtime.fake_provider import FakeTorino

oracle = DiagonalGate([1] * 7 + [-1])
qc = QuantumCircuit(3)
qc.h([0, 1, 2])
qc = qc.compose(grover_operator(oracle))
ideal = Statevector.from_instruction(qc).probabilities_dict()
qc.measure_all()

backend = FakeTorino()
circuits = [
    generate_preset_pass_manager(lvl, backend=backend, seed_transpiler=0).run(qc) for lvl in [0, 3]
]
dd = PassManager(
    [
        ALAPScheduleAnalysis(target=backend.target),
        PadDynamicalDecoupling(target=backend.target, dd_sequence=[XGate(), XGate()]),
    ]
)
circuits.append(dd.run(circuits[1]))
print([c.count_ops()["cz"] for c in circuits])
```

## Hellinger fidelity

To compare distributions we use the Hellinger fidelity: 1 is perfect. We
simulate the three versions with the backend's noise model, 8000 shots.

```python
from qiskit_aer.noise import NoiseModel
from qiskit_aer.primitives import SamplerV2
from qiskit.quantum_info import hellinger_fidelity

sampler = SamplerV2(
    seed=7, options={"backend_options": {"noise_model": NoiseModel.from_backend(backend)}}
)
result = sampler.run(circuits, shots=8000).result()
for res in result:
    probs = {k: v / 8000 for k, v in res.data.meas.get_counts().items()}
    print(f"{hellinger_fidelity(probs, ideal):.3f}")
```

Level 0 reaches about 0.92 and level 3 about 0.99: fewer gates, less error. With
dynamical decoupling it stays about the same. In this simulator it does not
help, because its noise model does not include the effects that decoupling
corrects, such as crosstalk between qubits. On real hardware it usually helps.

The lesson: the same configuration can help one circuit and hurt another. Always
inspect the transpiled circuits before you spend hardware time.

**Think.** Approximating the synthesis removes one ECR, but the fidelity of the
synthesis drops to $0.992$. When is it worth it?

<details data-kind="written" data-id="approximation-worth">
<summary>Answer</summary>

When the error of an ECR on the hardware is larger than the approximation error.
If removing a noisy gate saves more error than the approximation adds, the net
result improves. In an ideal simulator, approximating makes no sense: there is
no noise to save.

- Says it pays when the hardware ECR error exceeds the approximation error.
- Explains the net result: the noise saved is more than the error added.
- Notes that in an ideal simulator there is no noise to save.

</details>

## What goes wrong

The usual mistake is to compare two levels with one seed each and trust the
winner. Here is level 2 against level 3 on the same QFT with seed 10, then the
best of twenty seeds for each:

```python
from qiskit.circuit.library import QFTGate
from qiskit_ibm_runtime.fake_provider import FakeFez

fez = FakeFez()
qft = QuantumCircuit(8)
qft.append(QFTGate(8), range(8))


def cz(level, seed):
    pm = generate_preset_pass_manager(level, backend=fez, seed_transpiler=seed)
    return pm.run(qft).count_ops()["cz"]


print(cz(2, 10), cz(3, 10))
print(min(cz(2, s) for s in range(20)), min(cz(3, s) for s in range(20)))
```

```text
85 96
85 85
```

With seed 10, level 3 needs eleven CZs more than level 2. Over forty seeds,
level 3 was worse in 9, better in 15 and equal in 16. The best of twenty is the
same for both. One seed says more about the seed than about the level.

The same trap catches the opposite claim. Change a pass, see two fewer CZs with
one seed, and you have measured nothing: the seed alone moves the count by
twenty. Compare the best, or the median, of many seeds.

```exercise
ecr-per-level
approximate-unitary
noisy-fidelity
```

## To think about

- Today level 3 was the best on ECRs, but it is not always. How would you decide
  which level to use in your Ising project?
- `approximation_degree` trades exactness for fewer gates. Under what hardware
  conditions would you accept a 1% synthesis error?
- Level 3 lost to level 2 in 9 of 40 seeds. How many seeds would you run before
  you call one level better, and what statistic would you compare?

## Summary

- Level 0: characterize hardware. 1: light. 2: medium, the default. 3: the same
  passes iterated until the minimum.
- `approximation_degree` below 1 gives fewer CNOTs in exchange for exactness.
- `seed_transpiler` reproduces results. `initial_layout` fixes the starting
  physical qubits. The `*_method` parameters choose the algorithm of each stage.
- The seed moves the CZ count more than going from level 2 to 3. Compare levels
  or passes over many seeds, never one.
- To compare settings, simulate with noise and measure the Hellinger fidelity
  against the ideal distribution.

To go further on your own:

- Time `pm.run(qc)` at each level for an `efficient_su2(50)`.
- Original guides:
  [defaults and configuration options](https://quantum.cloud.ibm.com/docs/en/guides/defaults-and-configuration-options)
  ·
  [set the optimization level](https://quantum.cloud.ibm.com/docs/en/guides/set-optimization)
  ·
  [common parameters](https://quantum.cloud.ibm.com/docs/en/guides/common-parameters)
  ·
  [compare transpiler settings](https://quantum.cloud.ibm.com/docs/en/guides/compare-transpiler-settings).
