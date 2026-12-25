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

<details data-kind="number" data-answer="18">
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

<details data-kind="written" data-id="post-scheduling">
<summary>Answer</summary>

`post_scheduling`. It runs after the scheduling stage, when the delays already
exist. `pre_scheduling` goes before the timings are computed, and the `init`
ones are much earlier.

- Picks `post_scheduling`.
- Says the delays and timings already exist at that point.
- Places the `init` attributes much earlier in the flow.

</details>

## Dynamical decoupling

Dynamical decoupling is an error suppression technique. While a qubit waits
idle, the environment slowly dephases it. If we apply a sequence of pulses that
is the identity in total, for example X, Y, X, Y, we flip it on the Bloch sphere
and the effect of the noise cancels, like the refocusing pulses in nuclear
magnetic resonance.

$$
X Y X Y = bb(1) quad ( "up to phase" )
$$

It works best when there is a lot of idle time: qubits waiting while others
work.

Why flipping helps: a qubit's frequency drifts a little from run to run, so its
phase turns at a slightly different speed in each run. Averaged over many runs,
the Bloch vector shrinks. An X pulse mirrors every phase, so the runs that were
ahead are now behind, and the same drift brings them back. Slide the time:

```figure
echo
```

This works only for noise that stays put while the qubit idles. Noise that
changes faster than the pulses come is not undone.

**Think.** In one run, the qubit's frequency jumps to a new value right after
the X pulse. Where does its phase end, and what could you do about it?

<details data-kind="written" data-id="echo-jump">
<summary>Answer</summary>

It does not come back to the start. The pulse turns the first half's phase
around, but the second half now adds phase at another speed, so the two do not
cancel. Pulses closer together help: the frequency then has less time to change
between one pulse and the next.

- Says the phase does not return to the start.
- Says the two halves cancel only if the frequency is the same in both.
- Proposes more pulses, closer together.

</details>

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

<details data-kind="written" data-id="dd-abstract-circuit">
<summary>Answer</summary>

It is not yet known how long each qubit will wait. The waits depend on the
layout, the routing and the real duration of each gate. That is why DD goes at
the end.

- Says the idle times are not known before transpiling.
- Names layout, routing or gate durations as what sets the waits.
- Concludes DD belongs at the end of the flow.

</details>

## What goes wrong

The circuit above lasts 7.5 µs, and every one of its 12 qubits spends 78% to 82%
of that time idle. DD fills those waits with 44 `x` gates. Before you run it on
hardware, you would like to check on a simulator that it helps. Compare three
versions on `AerSimulator.from_backend`, which uses Sherbrooke's errors, T1 and
T2: the transpiled circuit, the same one with its waits written as `delay`, and
the one with DD. Sampled counts would add their own noise to the comparison, so
ask the density-matrix simulator for the exact probabilities of the 12 qubits
instead:

```python
from qiskit.quantum_info import hellinger_fidelity
from qiskit.transpiler.passes.scheduling import PadDelay
from qiskit_aer import AerSimulator

qc_delay = PassManager([ALAPScheduleAnalysis(target=target), PadDelay(target=target)]).run(qc_t)
used = sorted({qc_t.find_bit(q).index for instruction in qc_t.data for q in instruction.qubits})


def probabilities(simulator, circuit):
    circuit = circuit.copy()
    circuit.save_probabilities_dict(used)
    return simulator.run(circuit).result().data()["probabilities"]


ideal = probabilities(AerSimulator(), qc_t)
noisy = AerSimulator.from_backend(FakeSherbrooke(), method="density_matrix")
for name, circuit in [("transpiled", qc_t), ("with delays", qc_delay), ("with DD", qc_dd)]:
    print(name, round(hellinger_fidelity(ideal, probabilities(noisy, circuit)), 3))
```

```text
transpiled 0.987
with delays 0.912
with DD 0.912
```

Two surprises. First, the transpiled circuit looks better than it is: the
simulator adds relaxation only to instructions it sees, so a wait with no
`delay` costs nothing. Write the waits out and 0.987 falls to 0.912. Second, DD
does not help at all. The simulator models idle noise as T1 and T2 decay, which
is random at every instant. That is noise that changes faster than any pulse, so
the echo cannot undo it; the 44 extra gates neither save nor cost anything you
can see in the third decimal. The noise DD removes on hardware is the slow kind
in the figure, and this noise model does not contain it. Judge DD on the device,
or on a noise model that has slow noise.

```exercise
translate-ions
cancel-pairs
dd-pass-manager
idle-fractions
```

## Summary

- A `PassManager` is a list of passes.
- A `StagedPassManager` organizes pass managers by stages.
- You can replace any stage of a preset one, including the `pre_` and `post_`
  ones.
- Dynamical decoupling is added at the end: timing analysis and padding.
- DD undoes only noise that stays put during a wait. A simulator that models
  idle noise as T1 and T2 decay cannot show its gain, and counts a wait only
  when it is written as a `delay`.

To go further on your own:

- Draw `qc_dd` with `timeline_drawer`, passing `idle_wires=False` and the
  `target`, and look for the XYXY sequences.
- Try the sequence `[XGate(), XGate()]` and compare how many gates it adds
  against XYXY.
- Original guides:
  [transpile with pass managers](https://quantum.cloud.ibm.com/docs/en/guides/transpile-with-pass-managers)
  ·
  [dynamical decoupling pass manager](https://quantum.cloud.ibm.com/docs/en/guides/dynamical-decoupling-pass-manager).
