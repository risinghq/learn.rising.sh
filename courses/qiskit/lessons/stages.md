# The six stages of the transpiler

The preset pass manager chains six stages: `init`, `layout`, `routing`,
`translation`, `optimization` and `scheduling`. Here is which passes each one
uses and what effect it has on the circuit.

You need to have read the previous lesson: what an ISA circuit is and how to
transpile with `generate_preset_pass_manager`.

## Init

The first stage translates gates on three or more qubits into gates on one and
two, because almost all layout and routing algorithms only know how to work with
those. From level 1 it also does initial cleanup: it cancels pairs of inverse
gates and removes idle wires inside control flow. From level 2 it also removes
what cannot change the result (permutations, identity equivalents, diagonal
gates before a measurement) and consolidates two-qubit blocks. It is the natural
place to add your own early optimizations.

## Layout: virtual and physical

The qubits of your circuit are virtual: abstract entities. To run, each one is
assigned to a physical qubit of the chip, one to one. That assignment is the
layout.

Choosing it well is crucial. A good layout avoids SWAPs and uses the best
calibrated qubits. If your circuit has a central qubit that interacts with three
others, it is best to put it on a physical qubit with three neighbors.

### Move it

The toy T-shaped chip has five qubits. Physical qubit 1 has three neighbors and
qubit 4 has only one. The circuit is a star: the virtual qubit `a` makes a `cx`
with each of the other three. Choose a physical qubit for `a`. The other virtual
qubits go to the nearest free physical qubits.

In code, you fix that assignment with the `initial_layout` argument of
`generate_preset_pass_manager`: a list whose element `i` is the physical qubit
of virtual qubit `i`.

```figure
stages
```

The preset pass managers try several layout strategies. First they look for a
perfect layout, one that needs no SWAP:

| Pass            | Idea                                | When                            |
| --------------- | ----------------------------------- | ------------------------------- |
| `TrivialLayout` | virtual $i$ → physical $i$          | first attempt of levels 0 and 1 |
| `VF2Layout`     | subgraph isomorphism (no SWAP)      | looks for the perfect layout    |
| `SabreLayout`   | random layout + iterate `SabreSwap` | if there is no perfect layout   |

Another strategy, `DenseLayout`, which picks the most connected subgraph of the
chip, is not part of the presets. You have to ask for it with
`layout_method="dense"`.

## Routing

If two qubits that must interact are not neighbors, you have to move their
states with SWAP gates until they are. Each SWAP is expensive and noisy. On the
T chip, a `cx` between qubits 0 and 4 is achieved with `swap(4, 3)` and
`swap(3, 1)`, which carry the state of 4 to 1, a neighbor of 0.

Finding the minimum number of SWAPs is an NP-hard problem: impossible to solve
exactly except in small cases. Qiskit uses `SabreSwap`, a stochastic heuristic.
It gives good solutions, not necessarily optimal ones, and it can give different
results on each run. That is why it is common to transpile several times and
keep the best circuit.

For efficiency, layout and routing are computed together by default, although
they are logically distinct.

The Ising chain of your project has ten spins, and each one interacts only with
its two neighbors. How many SWAPs does it need on a chip whose map contains a
line of ten connected qubits?

<details data-kind="number" data-answer="0">
<summary>Answer</summary>

None. Put spin $k$ on the $k$-th qubit of that line and every pair that
interacts is already connected. `VF2Layout` exists to find such a layout.

</details>

## Translation

You write with whatever gates you want, but the chip only knows how to do a few:
its set of basis gates. This stage translates everything to them, which almost
always makes the circuit longer.

Two cases show the cost. A SWAP, if it is not native, costs three CNOTs. And a
Toffoli, on three qubits, costs six CNOTs and several one-qubit gates:

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.ccx(0, 1, 2)
print(qc.decompose().count_ops())
```

```text
OrderedDict({'cx': 6, 't': 4, 'tdg': 3, 'h': 2})
```

An algorithm with many Toffolis ends up as a deep circuit, strongly affected by
noise.

**Calculate.** Routing inserted 4 SWAPs in your circuit, and the chip has no
native SWAP. How many two-qubit gates do they add?

<details data-kind="number" data-answer="12">
<summary>Answer</summary>

They add 12: each SWAP is 3 CNOTs, and $4 times 3 = 12$. That is why minimizing
SWAPs is one of the main goals of the transpiler.

</details>

## Optimization

The optimization stage fights the depth that layout, routing and translation
added, by combining or removing gates. Sometimes the final circuit is even
shorter than the original. The passes change with the level:

| Level | Optimization passes                                                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | none                                                                                                                                     |
| 1     | in a loop: `Optimize1qGatesDecomposition` and `InverseCancellation`                                                                      |
| 2     | `TwoQubitPeepholeOptimization` once; in a loop: `RemoveIdentityEquivalent`, `Optimize1qGatesDecomposition` and `CommutativeCancellation` |
| 3     | in a loop: all those of level 2, also the peephole; at the end, `VF2PostLayout`                                                          |

The loops of levels 1 and 2 repeat while the size or the depth keep going down.
Level 3 also keeps the best point it has seen. Inside the loop, it checks that
everything is still in the basis gates. `VF2PostLayout`, which looks for a
layout with less error, is already applied from level 1 when routing ends. Level
3 repeats it after optimizing.

### Before you run it, bet

A 15-qubit GHZ state, with the CNOT always from qubit 0, on a chip where the
qubits are in a line: each one only sees its two neighbors. The original circuit
has 14 CNOTs, and qubit 0 has to interact with all of them. At level 0, how many
CNOTs will the result have?

1. 14, the same.
2. About 25.
3. About 60.

<details data-answer="3">
<summary>Result</summary>

A number quite a bit higher than the ones you wrote: around 62. At level 1 it
comes out near 50, and at levels 2 and 3 it usually ends at about 26.

</details>

```python
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

backend = GenericBackendV2(15, coupling_map=CouplingMap.from_line(15), seed=1)
ghz = QuantumCircuit(15)
ghz.h(0)
ghz.cx(0, range(1, 15))
for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1234)
    print(level, pm.run(ghz).count_ops()["cx"])
```

Since routing is stochastic, these numbers change with the seed. Even with a
fixed seed they can vary a little from one computer to another: heuristics do
not have to give the same circuit everywhere. What matters is the difference
between levels.

The tables on this page are not decorative: the stages can be inspected. Each
one is a `PassManager` that in turn contains controllers with conditions and
loops, so you have to walk through them to read the passes:

```python
def pass_names(controller):
    names = []
    for item in controller.passes:
        names.extend(pass_names(item) if hasattr(item, "passes") else [item.name()])
    return names


for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1234)
    for stage in ("init", "optimization"):
        pm_stage = getattr(pm, stage)
        found = pass_names(pm_stage.to_flow_controller()) if pm_stage else []
        print(level, stage, sorted(set(found)))
```

```text
0 init ['BasisTranslator', 'HighLevelSynthesis', 'UnitarySynthesis']
0 optimization []
1 init ['BasisTranslator', 'ContractIdleWiresInControlFlow', 'HighLevelSynthesis', 'InverseCancellation', 'UnitarySynthesis']
1 optimization ['BasisTranslator', 'ContractIdleWiresInControlFlow', 'Depth', 'FixedPoint', 'GatesInBasis', 'HighLevelSynthesis', 'InverseCancellation', 'Optimize1qGatesDecomposition', 'Size', 'UnitarySynthesis']
2 init ['BasisTranslator', 'CommutativeCancellation', 'ConsolidateBlocks', 'ContractIdleWiresInControlFlow', 'ElidePermutations', 'HighLevelSynthesis', 'InverseCancellation', 'RemoveDiagonalGatesBeforeMeasure', 'RemoveIdentityEquivalent', 'Split2QUnitaries', 'UnitarySynthesis']
2 optimization ['BasisTranslator', 'CommutativeCancellation', 'ContractIdleWiresInControlFlow', 'Depth', 'FixedPoint', 'GatesInBasis', 'HighLevelSynthesis', 'Optimize1qGatesDecomposition', 'RemoveIdentityEquivalent', 'Size', 'TwoQubitPeepholeOptimization', 'UnitarySynthesis']
3 init ['BasisTranslator', 'CommutativeCancellation', 'ConsolidateBlocks', 'ContractIdleWiresInControlFlow', 'ElidePermutations', 'HighLevelSynthesis', 'InverseCancellation', 'RemoveDiagonalGatesBeforeMeasure', 'RemoveIdentityEquivalent', 'Split2QUnitaries', 'UnitarySynthesis']
3 optimization ['ApplyLayout', 'BasisTranslator', 'CommutativeCancellation', 'ContractIdleWiresInControlFlow', 'Depth', 'GatesInBasis', 'HighLevelSynthesis', 'MinimumPoint', 'Optimize1qGatesDecomposition', 'RemoveIdentityEquivalent', 'Size', 'TwoQubitPeepholeOptimization', 'UnitarySynthesis', 'VF2PostLayout']
```

## Scheduling

The last stage only runs if you ask for it, with `scheduling_method`: `asap` (as
soon as possible) or `alap` (as late as possible).

It accounts for idle times: it inserts `Delay` instructions where a qubit waits
doing nothing. That way you know how long the circuit will last on the backend.

It works in two parts: an analysis pass, which notes when each instruction
starts (`ALAPScheduleAnalysis`), and a padding pass, which inserts the delays
(`PadDelay`) or, instead of empty waits, dynamical decoupling sequences
(`PadDynamicalDecoupling`).

```python
ghz = QuantumCircuit(5)
ghz.h(0)
ghz.cx(0, range(1, 5))
pm = generate_preset_pass_manager(
    optimization_level=3,
    backend=GenericBackendV2(5, seed=1),
    scheduling_method="asap",
    seed_transpiler=1234,
)
print(pm.run(ghz).count_ops())
```

```text
OrderedDict({'delay': 7, 'cx': 4, 'rz': 2, 'sx': 1})
```

The `delay` instructions are the wait times that were inserted.

**Think.** You transpile the same circuit twice, without fixing a seed, and you
get different depths. Why?

<details data-kind="written" data-id="random-depth">
<summary>Answer</summary>

Because `SabreLayout` and `SabreSwap` use randomness. The translation to basis
gates is deterministic. The variation comes from layout and routing. Fix
`seed_transpiler` to reproduce a result.

- Names `SabreLayout` and `SabreSwap` as random.
- Locates the variation in layout and routing, not in translation.
- Fixes it with `seed_transpiler`.

</details>

## What goes wrong

Most layout mistakes come from choosing physical qubits by hand. An
`initial_layout` turns off the search: `VF2Layout` no longer looks for the
qubits with the lowest error, and routing has to live with your choice.

`FakeFez` carries a real calibration, and that calibration lists couplers that
do not work: their CZ error is 1. Here are the broken couplers, and three
layouts for a five-qubit GHZ chain: the transpiler's own choice, qubits 0 to 4,
and five qubits spread across the chip:

```python
from qiskit_ibm_runtime.fake_provider import FakeFez

fez = FakeFez()
broken = sorted({tuple(sorted(q)) for q, p in fez.target["cz"].items() if p.error >= 1})
print(broken)

chain = QuantumCircuit(5)
chain.h(0)
for i in range(4):
    chain.cx(i, i + 1)
chain.measure_all()
for layout in (None, [0, 1, 2, 3, 4], [0, 20, 40, 60, 80]):
    pm = generate_preset_pass_manager(2, backend=fez, initial_layout=layout, seed_transpiler=1)
    isa = pm.run(chain)
    used = {
        tuple(sorted(isa.find_bit(b).index for b in inst.qubits))
        for inst in isa.data
        if inst.operation.name == "cz"
    }
    print(isa.count_ops()["cz"], sorted(used & set(broken)))
```

```text
[(27, 28), (31, 32), (32, 33), (68, 69), (80, 81), (106, 107), (139, 155)]
4 []
4 []
58 [(80, 81)]
```

The first two need the minimum of four CZs. Sampled 4,000 times on the noisy
`FakeFez`, the transpiler's choice gives `00000` or `11111` in 95.6% of shots,
and qubits 0 to 4 in 93.1%. The calibrations of those five qubits cost 2.5
points.

The spread layout costs 58 CZs, because routing has to carry states across the
chip. One of its SWAPs crosses the broken coupler 80–81, so no run can come out
right. Routing does not avoid it: it reads the coupling map, which still lists
the edge. Only the error-aware layout passes keep the circuit away from it.

Pin a layout only when you have a reason the transpiler cannot see, such as
qubits you calibrated yourself. Then check the edges it uses against the target.

```exercise
cx-ghz-line
star-layout
best-of-seeds
```

## Summary

- `init` lowers gates on three or more qubits to one and two, and cleans up what
  cannot change the result.
- `layout` chooses physical qubits: `TrivialLayout`, `VF2Layout` and
  `SabreLayout`.
- `routing` inserts SWAPs with `SabreSwap`, a stochastic heuristic. Each SWAP
  costs 3 CNOTs.
- `translation` lowers to basis gates and `optimization` recovers what was lost,
  more the higher the level.
- `scheduling`, only if you ask for it with `asap` or `alap`, adds the `Delay`s.
- A hand-pinned `initial_layout` skips the error-aware search. On `FakeFez` a
  spread layout cost 58 CZs and crossed a broken coupler.

To go further on your own:

- Repeat the 15-qubit GHZ on a line with 100 different seeds at level 1 and plot
  the histogram of `depth()`.
- Use `plot_circuit_layout(isa, backend)` to see which physical qubits the
  layout chose.
- Original guide:
  [transpiler stages](https://quantum.cloud.ibm.com/docs/en/guides/transpiler-stages).
