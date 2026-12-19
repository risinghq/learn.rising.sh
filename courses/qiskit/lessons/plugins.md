# Plugins and AI transpilation

Qiskit lets third-party packages add features to the transpiler through plugins.
Here are the three kinds, how to list them, use them and create them, and the
routing and synthesis passes that use artificial intelligence.

You need the previous lessons of this unit.

## Three kinds of plugins

| Kind                 | Input → output                                  |
| -------------------- | ----------------------------------------------- |
| Stage                | replaces one of the 6 stages                    |
| Unitary synthesis    | matrix → circuit                                |
| High-level synthesis | object (Clifford, linear function...) → circuit |

The first is chosen with the arguments that end in `method`. The second with
`unitary_synthesis_method`, and the third with `hls_config`.

There are also third-party plugins, installed with `pip`. Before you install
one, check that it is compatible with your version of Qiskit. Some have stayed
on old versions.

## Seeing which plugins exist

For each kind there is a function that lists what is installed:

```python
from qiskit.transpiler.passes.synthesis import (
    unitary_synthesis_plugin_names,
    high_level_synthesis_plugin_names,
)
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

print(unitary_synthesis_plugin_names())
print(high_level_synthesis_plugin_names("clifford"))
print(list_stage_plugins("routing"))
```

```text
['aqc', 'clifford', 'default', 'gridsynth', 'sk']
['ag', 'bm', 'default', 'greedy', 'layers', 'lnn']
['basic', 'default', 'lookahead', 'none', 'sabre']
```

Among the unitary ones are `aqc`, `clifford`, `gridsynth` and `sk`, the
Solovay-Kitaev algorithm. For Clifford there are six methods, counting
`default`.

## Using a plugin

To use a stage plugin, pass its name in the argument of that stage that ends in
`method`: here, `routing_method="lookahead"`. For unitary synthesis, use
`unitary_synthesis_method`, with its options in a free dictionary,
`unitary_synthesis_plugin_config`. For high level, create an `HLSConfig` with a
list of methods per kind of object. They are tried in order until one works.

```python
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.transpiler.passes import HLSConfig
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

backend = FakeSherbrooke()
pm1 = generate_preset_pass_manager(3, backend=backend, routing_method="lookahead")
pm2 = generate_preset_pass_manager(
    3,
    backend=backend,
    unitary_synthesis_method="sk",
    unitary_synthesis_plugin_config=dict(basis_gates=["cz", "id", "rz", "sx", "x"]),
)
hls_config = HLSConfig(clifford=["layers"], linear_function=["pmh"])
pm3 = generate_preset_pass_manager(3, backend=backend, hls_config=hls_config)
```

## Creating a plugin

Creating a plugin is a great way to share your work. There are two steps. First,
a subclass of the right abstract class: `PassManagerStagePlugin`,
`UnitarySynthesisPlugin` or `HighLevelSynthesisPlugin`. This layout plugin
implements `pass_manager`. It runs `VF2Layout` with more trials the higher the
optimization level, and then embeds the layout in the device:

```python
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import VF2Layout
from qiskit.transpiler.preset_passmanagers import common
from qiskit.transpiler.preset_passmanagers.plugin import PassManagerStagePlugin


class MyLayoutPlugin(PassManagerStagePlugin):
    def pass_manager(self, pass_manager_config, optimization_level=None):
        layout_pm = PassManager(
            [
                VF2Layout(
                    coupling_map=pass_manager_config.coupling_map,
                    max_trials=optimization_level * 10 + 1,
                    target=pass_manager_config.target,
                )
            ]
        )
        layout_pm += common.generate_embed_passmanager(pass_manager_config.coupling_map)
        return layout_pm
```

Second, expose it as an entry point in the package metadata, for example in
`pyproject.toml`:

```toml
[project.entry-points."qiskit.transpiler.layout"]
"my_layout" = "my_qiskit_plugin:MyLayoutPlugin"
```

Each plugin needs a unique name. The ones Qiskit uses, such as `default` or
`sk`, are reserved.

## Synthesis plugins

The other two kinds follow the same scheme. A `UnitarySynthesisPlugin`
implements `run`, which receives a NumPy matrix and returns a `DAGCircuit`. It
declares what it supports with properties such as `supports_basis_gates` or
`supports_coupling_map`.

A `HighLevelSynthesisPlugin` implements `run`, which receives the object, for
example a `Clifford`, and returns a `QuantumCircuit`. It returns `None` if it
cannot synthesize it, and then the next method is tried.

```python
from qiskit.synthesis import synth_clifford_bm
from qiskit.transpiler.passes.synthesis.plugin import HighLevelSynthesisPlugin


class MyCliffordSynthesisPlugin(HighLevelSynthesisPlugin):
    def run(self, high_level_object, coupling_map=None, target=None, qubits=None, **options):
        if high_level_object.num_qubits <= 3:
            return synth_clifford_bm(high_level_object)
        return None
```

The entry points are `qiskit.unitary_synthesis` and `qiskit.synthesis`. In the
latter, the name carries the kind of object, a dot, and the name of the plugin:

```toml
[project.entry-points."qiskit.synthesis"]
"clifford.my_clifford_synthesis" = "my_qiskit_plugin:MyCliffordSynthesisPlugin"
```

### Before you run it, bet

We pass that plugin to an `HLSConfig` followed by `greedy`, a method that Qiskit
already ships. They are tried in order, and the first one that returns a circuit
wins. With a 5-qubit Clifford, who synthesizes it?

<details>
<summary>Result</summary>

`greedy`. My plugin only accepts up to 3 qubits and returns `None`. That is not
an error. It is the signal to move on to the next method.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import random_clifford
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import HLSConfig, HighLevelSynthesis


def left_unsynthesized(n, methods):
    qc = QuantumCircuit(n)
    qc.append(random_clifford(n, seed=1), range(n))
    out = PassManager([HighLevelSynthesis(hls_config=HLSConfig(clifford=methods))]).run(qc)
    return "clifford" in out.count_ops()


alone = [(MyCliffordSynthesisPlugin(), {})]
with_fallback = [(MyCliffordSynthesisPlugin(), {}), "greedy"]
for n in (3, 5):
    print(n, left_unsynthesized(n, alone), left_unsynthesized(n, with_fallback))
```

```text
3 False False
5 True False
```

With my plugin alone, the 3-qubit one is synthesized, but the 5-qubit one stays
as an untouched `clifford`. With `greedy` behind it, both are synthesized.

**Think.** Your algorithm receives a Clifford operator and returns a short
circuit. Which kind of plugin do you write?

<details data-kind="written" data-id="clifford-plugin">
<summary>Answer</summary>

High-level synthesis. Cliffords are high-level objects, and your plugin
registers as `clifford.<name>` in `qiskit.synthesis`. A stage plugin replaces a
whole stage, and unitary synthesis receives a matrix, not a `Clifford`.

- Picks a high-level synthesis plugin.
- Says a Clifford is a high-level object.
- Rules out a stage plugin, which replaces a whole stage.
- Rules out unitary synthesis, which receives a matrix.

</details>

## Passes with artificial intelligence

AI transpiler passes replace traditional passes and often give better results,
with less depth and fewer CNOTs, while being much faster than exact methods such
as satisfiability solvers. They come in the `qiskit-ibm-transpiler` package,
which does not work in the environment of this course. It requires a version of
Qiskit and Python that it supports and, for local mode, the `ai-local-mode`
extra. In an environment of your own that meets its requirements:

```sh
pip install "qiskit-ibm-transpiler[ai-local-mode]"
```

| Pass                        | What it does                                                    |
| --------------------------- | --------------------------------------------------------------- |
| `AIRouting`                 | layout + routing · `layout_mode`: `keep`, `improve`, `optimize` |
| `AICliffordSynthesis`       | H, S, CX blocks · up to 9 qubits                                |
| `AILinearFunctionSynthesis` | CX and SWAP blocks · up to 9 qubits                             |
| `AIPermutationSynthesis`    | SWAP blocks · 27, 33 or 65 qubits                               |
| `AIPauliNetworkSynthesis`   | H, S, SX, CX, rotations · up to 6 qubits                        |

`AIRouting` does layout and routing at once. Its `layout_mode` can be `keep`,
which respects the previous layout. It can be `improve`, which uses it as a
starting point. Or it can be `optimize`, the default, which ignores it.

The typical shape: first `AIRouting`, then a collection pass, which gathers
blocks of the right kind and of a supported size, and then the synthesis pass,
which re-synthesizes them. By default it only replaces a block if the new one
has fewer CNOTs. The synthesis needs the block to sit on a connected subgraph of
the coupling map. If not, it warns and leaves it as it is. There is also
`generate_ai_pass_manager`, which combines Qiskit's heuristic passes with the AI
ones, with one level for each part.

This code needs that package and that environment:

```python no-run
from qiskit_ibm_transpiler.ai.routing import AIRouting
from qiskit_ibm_transpiler.ai.collection import CollectLinearFunctions
from qiskit_ibm_transpiler.ai.synthesis import AILinearFunctionSynthesis
from qiskit_ibm_transpiler import generate_ai_pass_manager

ai_pm = PassManager(
    [
        AIRouting(backend=backend, optimization_level=3, layout_mode="optimize", local_mode=True),
        CollectLinearFunctions(),
        AILinearFunctionSynthesis(backend=backend, local_mode=True),
    ]
)
hybrid = generate_ai_pass_manager(
    coupling_map=backend.coupling_map,
    ai_optimization_level=3,
    optimization_level=3,
    ai_layout_mode="optimize",
)
```

The passes use several threads. You adjust that with `max_threads` or the
`AI_TRANSPILER_MAX_THREADS` variable.

**Think.** Your circuit must run on physical qubits 10 to 15, which you already
fixed. Which `layout_mode` do you use in `AIRouting`?

<details data-kind="written" data-id="layout-mode-keep">
<summary>Answer</summary>

`keep`: it respects the given layout. It usually gives worse results because it
has less freedom, but it is what you need. `improve` can move the qubits and
`optimize` ignores your layout.

- Picks `keep`.
- Says it respects the layout you fixed.
- Admits the cost: less freedom, usually a worse result.
- Notes that `improve` and `optimize` can move the qubits.

</details>

## What goes wrong

**Picking a method by its name.** Each Clifford method is good at something, and
the name does not say what. These are the mean CNOTs over five random Cliffords
per size, lowered to `cx` and `u`. `bm` only takes up to 3 qubits:

```python
from qiskit import transpile

for n in (3, 5, 7, 9):
    row = []
    for method in ("ag", "bm", "greedy", "layers", "lnn"):
        if method == "bm" and n > 3:
            row.append("-")
            continue
        total = 0
        for seed in range(5):
            qc = QuantumCircuit(n)
            qc.append(random_clifford(n, seed=seed), range(n))
            out = transpile(
                qc,
                basis_gates=["cx", "u"],
                hls_config=HLSConfig(clifford=[method]),
                optimization_level=0,
            )
            total += out.count_ops().get("cx", 0)
        row.append(total / 5)
    print(n, *row)
```

```text
3 6.8 3.8 6.8 5.8 18.6
5 23.2 - 16.2 20.2 61.6
7 47.6 - 29.2 46.4 122.4
9 81.6 - 42.6 79.6 210.8
```

`bm` wins at 3 qubits and `greedy` wins above it. `lnn` costs five times as much
as `greedy` at 9 qubits. It pays for a guarantee: every CNOT it emits acts on
neighbours along a line, so routing adds nothing. On a line of qubits that
guarantee can be worth it. Decide with the CNOT count after routing on your
device, not with the method's name.

**Counting before lowering.** A synthesis function returns blocks that still
hide CNOTs. Count only once the circuit is in the basis you will run:

```python
from qiskit.synthesis import synth_clifford_layers

raw = synth_clifford_layers(random_clifford(3, seed=1))
lowered = transpile(raw, basis_gates=["cx", "u"], optimization_level=0)
print(raw.count_ops().get("cx", 0), lowered.count_ops()["cx"])
```

```text
0 6
```

The raw circuit holds `S1`, `CX_dg` and `CZ` blocks, so it reports 0 CNOTs.
After lowering it has 6.

**Paying for precision you cannot use.** An `rz` with an arbitrary angle has no
exact circuit in Clifford+T, so a plugin approximates it. Compare the T count,
the gate count and the error of two approximations of `rz(0.7)`. `gridsynth`
takes a target error `epsilon`. Solovay–Kitaev takes a recursion degree:

```python
from qiskit.circuit.library import RZGate
from qiskit.quantum_info import Operator, average_gate_fidelity
from qiskit.synthesis import gridsynth_rz
from qiskit.transpiler.passes import SolovayKitaev

target = Operator(RZGate(0.7))


def report(name, circuit):
    ops = circuit.count_ops()
    t = ops.get("t", 0) + ops.get("tdg", 0)
    err = 1 - average_gate_fidelity(Operator(circuit), target)
    print(name, t, circuit.size(), f"{err:.0e}")


for eps in (1e-2, 1e-4, 1e-6):
    report(f"gridsynth {eps:.0e}", gridsynth_rz(0.7, epsilon=eps))

rz = QuantumCircuit(1)
rz.rz(0.7, 0)
for degree in (2, 3, 4):
    report(f"sk {degree}", SolovayKitaev(recursion_degree=degree)(rz))
```

```text
gridsynth 1e-02 21 54 1e-05
gridsynth 1e-04 41 103 7e-10
gridsynth 1e-06 64 159 4e-14
sk 2 85 153 1e-04
sk 3 421 773 2e-05
sk 4 2367 4301 1e-07
```

`gridsynth` adds about 20 T gates for each factor of 100 in precision.
Solovay–Kitaev at degree 4 needs 2367 T gates to reach an error of 1e-7.
`gridsynth` reaches 7e-10 with 41. On a fault-tolerant machine each T gate is
the expensive one. An error far below the noise of the rest of the circuit buys
nothing, so pick `epsilon` from your error budget, not as small as it goes.

```exercise
list-methods
routing-method
clifford-plugin
fewest-cx
```

## To think about

- A plugin that tries four methods and keeps the best is four times slower than
  one method. When is that worth paying for, and when is it not?

- What advantage does publishing a plugin have over handing your loose pass to
  each colleague? And what does it cost to maintain?
- AI passes reduce CNOTs, but they are a black box. In which cases would you use
  them in your Ising project, and what would you check before trusting them?

## Summary

- There are stage plugins, unitary synthesis plugins and high-level synthesis
  plugins.
- You use them with the `*_method` arguments and `hls_config`.
- You create them with a subclass and an entry point in `pyproject.toml`.
- AI passes improve routing and synthesis: `AIRouting`, `AI*Synthesis`,
  `Collect*`, `generate_ai_pass_manager`.
- No Clifford method wins everywhere: at 9 qubits `greedy` uses 43 CNOTs and
  `lnn` 211. Count CNOTs after lowering, never on the raw synthesis output.
- `gridsynth` reaches an error of 7e-10 with 41 T gates. Solovay–Kitaev needs
  2367 for 1e-7.
- The unit's project is next: the depth budget of the spin chain.

To go further on your own:

- Transpile an `efficient_su2(20)` for `FakeSherbrooke` with `routing_method`
  `sabre`, `lookahead` and `basic`, and compare the SWAPs.
- In a separate environment, with a Qiskit version that the package supports,
  install `qiskit-ibm-transpiler[ai-local-mode]` and compare
  `generate_ai_pass_manager` against level 3 on `FakeFez`.
- Original guides:
  [transpiler plugins](https://quantum.cloud.ibm.com/docs/en/guides/transpiler-plugins)
  ·
  [create a transpiler plugin](https://quantum.cloud.ibm.com/docs/en/guides/create-transpiler-plugin)
  ·
  [AI transpiler passes](https://quantum.cloud.ibm.com/docs/en/guides/ai-transpiler-passes).
