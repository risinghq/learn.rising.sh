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

<details>
<summary>Answer</summary>

High-level synthesis. Cliffords are high-level objects, and your plugin
registers as `clifford.<name>` in `qiskit.synthesis`. A stage plugin replaces a
whole stage, and unitary synthesis receives a matrix, not a `Clifford`.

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

<details>
<summary>Answer</summary>

`keep`: it respects the given layout. It usually gives worse results because it
has less freedom, but it is what you need. `improve` can move the qubits and
`optimize` ignores your layout.

</details>

## Your project: transpile the chain

This ends transpilation, and it is milestone three of your project. You already
have the circuit of several Trotter steps of the spin chain. Transpile it for
`FakeFez`, compare the four optimization levels and measure how much depth each
step adds. That depth will decide how many steps fit when you run on real
hardware.

```python
from qiskit_ibm_runtime.fake_provider import FakeFez


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


backend = FakeFez()
qc = chain(6, 1.0, 0.5, 0.1, 3)
for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1)
    print(level, pm.run(qc).depth())
```

You will see something like 126, 95, 75 and 74. The last two levels barely
differ on this chain, and they can give one layer more or less depending on the
machine.

## Your turn

Six exercises. Write the three calls that list the methods Qiskit already ships
for Clifford, unitaries and routing. Change the routing method of a grid to
remove CNOTs. Write your own Clifford synthesis plugin, which gives up above
three qubits and lets the next method take over. Then the three exercises of the
milestone.

```exercise
list-methods
routing-method
clifford-plugin
milestone3-transpiled
milestone3-levels
milestone3-budget
```

## To think about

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
- Only the unit review is left. The next unit is about noise.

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
