# Pass managers and dynamical decoupling

You do not have to use the stock pass manager. You can build your own from the
passes in `qiskit.transpiler.passes`, organize it by stages, or swap stages of a
preset one. And an advanced example: a pass manager that adds dynamical
decoupling.

You need the previous lessons of this unit.

## Your own pass manager

The `qiskit.transpiler.passes` module has a great many passes for building your
own pass manager. It is enough to pass a list to `PassManager`.

This one gathers consecutive two-qubit gates into blocks (`Collect2qBlocks`),
consolidates each block into a single unitary (`ConsolidateBlocks`) and
synthesizes it into `rx`, `ry` and `rxx` (`UnitarySynthesis`), the gates of a
trapped-ion computer:

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import Collect2qBlocks, ConsolidateBlocks, UnitarySynthesis

basis_gates = ["rx", "ry", "rxx"]
translate = PassManager(
    [
        Collect2qBlocks(),
        ConsolidateBlocks(basis_gates=basis_gates),
        UnitarySynthesis(basis_gates),
    ]
)
circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.cx(1, 0)
print(sorted(translate.run(circuit).count_ops()))
```

```text
['rx', 'rxx', 'ry']
```

The two `cx` gates are consolidated and re-synthesized in the ion basis.

## A staged pass manager

A `StagedPassManager` is one level up. Instead of passes, it contains pass
managers, one per stage. Here we declare two, `init` and `translation`:

```python
from qiskit.transpiler import StagedPassManager
from qiskit.transpiler.passes import Unroll3qOrMore

init = PassManager([UnitarySynthesis(basis_gates, min_qubits=3), Unroll3qOrMore()])
staged_pm = StagedPassManager(stages=["init", "translation"], init=init, translation=translate)
```

`init` synthesizes the unitaries on three or more qubits and breaks down large
gates. `translation` is the pass manager from before. There is no limit to the
number of stages.

## Modifying a preset pass manager

Another very useful way is to start from a preset one and change some stages.
Each of the six stages also has a stage before it, `pre_*`, and one after it,
`post_*`, empty by default.

### Before you run it, bet

How many stages will the pass manager see in total, counting the `pre_` and
`post_` ones?

<details>
<summary>Result</summary>

18: six stages, each with its `pre_` and its `post_`.

</details>

```python
import numpy as np
from qiskit.circuit.library import HGate, RXGate, PhaseGate, TGate, TdgGate
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.transpiler.passes import InverseCancellation
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

pass_manager = generate_preset_pass_manager(3, FakeSherbrooke())
pass_manager.pre_layout = PassManager(
    [
        InverseCancellation(
            [
                HGate(),
                (RXGate(np.pi / 4), RXGate(-np.pi / 4)),
                (PhaseGate(np.pi / 4), PhaseGate(-np.pi / 4)),
                (TGate(), TdgGate()),
            ]
        )
    ]
)
print(len(pass_manager.expanded_stages))
```

```text
18
```

Here we add a `pre_layout` stage with `InverseCancellation`. It removes pairs of
inverse gates, such as `t` followed by `t`†, before the layout is chosen. The
stage-generating functions, such as `generate_embed_passmanager`, help build
common stages.

**Think.** You want a pass that runs right after the timing of each gate is
computed. Which attribute do you assign: `pre_scheduling`, `post_scheduling`,
`post_init` or `pre_init`?

<details>
<summary>Answer</summary>

`post_scheduling`. It runs after the scheduling stage, when the delays already
exist. `pre_scheduling` goes before the timings are computed, and the `init`
ones are much earlier.

</details>

## Dynamical decoupling

Dynamical decoupling is an error suppression technique. While a qubit waits
idle, the environment slowly dephases it. If we apply a sequence of pulses that
is the identity in total, for example X, Y, X, Y, we flip it on the Bloch sphere
and the effect of the noise cancels, like the refocusing pulses in nuclear
magnetic resonance.

$$XYXY = \mathbb{1} \quad (\text{up to phase})$$

It works best when there is a lot of idle time: qubits waiting while others
work.

## The DD pass manager

Step by step:

1. First we transpile the circuit to the backend. Decoupling is added after
   transpiling and scheduling the timings.
2. The `y` gate is not a basis gate of Sherbrooke, so you have to add it to the
   `Target` with the duration and error of the `x`, which are equal.
3. Then, a `PassManager` with two passes: `ALAPScheduleAnalysis`, which computes
   when each instruction starts, and `PadDynamicalDecoupling`, which fills the
   waits with the sequence.
4. Last, `BasisTranslator` converts the `y` gates into basis gates. The circuit
   is ready, with explicit `delay` instructions.

```python
from qiskit.circuit.library import XGate, YGate, efficient_su2
from qiskit.transpiler import InstructionProperties
from qiskit.transpiler.passes import BasisTranslator
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit.circuit.equivalence_library import SessionEquivalenceLibrary as sel

target = FakeSherbrooke().target
basis_gates = list(target.operation_names)
qc = efficient_su2(12, entanglement="circular", reps=1)
qc_t = generate_preset_pass_manager(1, target=target, seed_transpiler=12345).run(qc)
qc_t.assign_parameters(
    np.random.default_rng(1234).uniform(-np.pi, np.pi, qc_t.num_parameters), inplace=True
)

target.add_instruction(
    YGate(),
    {
        (q,): InstructionProperties(
            duration=target["x"][(q,)].duration, error=target["x"][(q,)].error
        )
        for q in range(target.num_qubits)
    },
)

dd_pm = PassManager(
    [
        ALAPScheduleAnalysis(target=target),
        PadDynamicalDecoupling(target=target, dd_sequence=[XGate(), YGate(), XGate(), YGate()]),
    ]
)
qc_dd = BasisTranslator(sel, basis_gates)(dd_pm.run(qc_t))
print("delay" in qc_dd.count_ops(), "y" in qc_dd.count_ops())
```

```text
True False
```

**Think.** You apply `PadDynamicalDecoupling` to an abstract circuit, before
transpiling. What is the problem?

<details>
<summary>Answer</summary>

It is not yet known how long each qubit will wait. The waits depend on the
layout, the routing and the real duration of each gate. That is why DD goes at
the end.

</details>

## Your turn

Three exercises. Build the pass manager that translates to the gates of a
trapped-ion computer. Replace the cancellation pass in the `pre_layout` stage of
a preset one. Build the dynamical decoupling pass manager over a circuit that is
already scheduled.

```exercise
translate-ions
cancel-pairs
dd-pass-manager
```

## To think about

- `PadDynamicalDecoupling` needs the gate durations. What information in the
  `Target` would an invented chip need so that you could use it?
- In your Ising chain, the qubits at the ends wait while those in the middle
  work. At which stage of the pass manager would you put a pass to take
  advantage of that, and why there?

## Summary

- A `PassManager` is a list of passes.
- A `StagedPassManager` organizes pass managers by stages.
- You can replace any stage of a preset one, including the `pre_` and `post_`
  ones.
- Dynamical decoupling is added at the end: timing analysis and padding.

To go further on your own:

- Draw `qc_dd` with `timeline_drawer`, passing `idle_wires=False` and the
  `target`, and look for the XYXY sequences.
- Try the sequence `[XGate(), XGate()]` and compare how many gates it adds
  against XYXY.
- Original guides:
  [transpile with pass managers](https://quantum.cloud.ibm.com/docs/en/guides/transpile-with-pass-managers)
  ·
  [dynamical decoupling pass manager](https://quantum.cloud.ibm.com/docs/en/guides/dynamical-decoupling-pass-manager).
