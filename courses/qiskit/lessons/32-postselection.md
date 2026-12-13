# Postselection

Postselecting means keeping only some samples after measuring. In this lesson we
do not choose a result because it has a desired physical property: we look for
signs that the device may have suffered a non-Markovian error, and we discard
the samples that fail those checks.

The technique changes the observed distribution and reduces the number of useful
shots. You must report how many samples survive, not only the filtered result.
Filtering is not correction: it does not recover the lost state.

You need the earlier lessons of this unit.

## Checking that the bit flips

The guide adds the check at the end of the circuit:

1. The active qubits are measured, as usual.
2. A slow X pulse, an $RX(\pi)$ rotation, is applied to each one.
3. They are measured again.
4. If everything went well, the second measurement is the first one inverted. If
   it does not match, that shot probably suffered a slow or correlated error and
   is discarded.

These tools come from the addons utilities package, `qiskit-addon-utils`; in the
most recent client versions they are also in `qiskit-mitigation`, which also
allows checks at the start of the circuit.

It is a partial detector: it does not check every error, and the control pulse
has imperfections too.

## Neighboring qubits count too

A qubit the circuit does not use can be a neighbor of an active one. Because of
the coupling, that spectator gives information about correlated errors, so it is
also measured and checked. The pass that adds the spectators uses the backend's
coupling map to find them. And since the slow pulse is an RX, you need a backend
with fractional gates.

## Adding the checks

The guide's example prepares a four-qubit GHZ and transpiles it for a backend
with fractional gates. A `PassManager` with two passes adds the spectator
measurements and the bit-flip check. The resulting circuit runs with `Executor`,
and the result has four registers: `meas` and `spec`, before the pulse, and
`meas_ps` and `spec_ps`, after it. This example needs an IBM account:

```python no-run
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, QuantumProgram, Executor
from qiskit_addon_utils.noise_management.post_selection.transpiler.passes import (
    AddPostSelectionMeasures,
    AddSpectatorMeasures,
)

backend = QiskitRuntimeService().least_busy(use_fractional_gates=True)
transpiled = generate_preset_pass_manager(optimization_level=3, backend=backend).run(circuit)
post_selection_pm = PassManager(
    [
        AddSpectatorMeasures(backend.coupling_map, add_barrier=True),
        AddPostSelectionMeasures(x_pulse_type="rx"),
    ]
)
template_circuit_ps = post_selection_pm.run(transpiled)

program = QuantumProgram(shots=4000)
program.append_circuit_item(template_circuit_ps)
executor_result = Executor(backend).run(program).result()[0]
print(list(executor_result.keys()))  # ['meas', 'spec', 'meas_ps', 'spec_ps']
```

## The mask decides what stays

`PostSelector` interprets those registers. It is created from the circuit with
the checks and from the coupling map, and `compute_mask` returns a boolean mask
with one value per shot: `True` keeps, `False` discards.

There are two strategies:

| Strategy | Discards the shot if...                       |
| -------- | --------------------------------------------- |
| `node`   | any bit did not flip                          |
| `edge`   | on some edge, neither of the two bits flipped |

The guide computes both and combines them with a logical `&`; in its example on
a QPU, 83.3% of the shots are kept.

### Place a bet before combining

`node` discards the shot if any qubit did not flip its bit. `edge` looks at each
edge of the coupling map and only discards if, on some edge, neither of the two
bits flipped. How many shots does `mask_node & mask_edge` keep, compared with
`node` alone?

1. Fewer than `node`.
2. The same as `node`.
3. The same as `edge`.
4. More than `node` and than `edge`.

We check it on a four-qubit GHZ in a line, with the checks, in Aer with a 3%
readout error and 2% per CNOT:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error
from qiskit_addon_utils.noise_management.post_selection import PostSelector
from qiskit_addon_utils.noise_management.post_selection.transpiler.passes import (
    AddPostSelectionMeasures,
)

ghz = QuantumCircuit(4)
ghz.h(0)
for q in range(3):
    ghz.cx(q, q + 1)
ghz.measure_all()
ghz_ps = PassManager([AddPostSelectionMeasures(x_pulse_type="rx")]).run(ghz)

model = NoiseModel()
model.add_all_qubit_readout_error(ReadoutError([[0.97, 0.03], [0.03, 0.97]]))
model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
sim = AerSimulator(noise_model=model, seed_simulator=11)
memory = sim.run(ghz_ps, shots=4000, memory=True).result().get_memory()


def bits(i):
    return np.array([[b == "1" for b in reversed(m.split()[i])] for m in memory])


data = {"meas": bits(1), "meas_ps": bits(0)}
selector = PostSelector.from_circuit(ghz_ps, [(0, 1), (1, 2), (2, 3)])
mask_node = selector.compute_mask(data, strategy="node")
mask_edge = selector.compute_mask(data, strategy="edge")
print(
    f"node: {mask_node.mean():.1%} · edge: {mask_edge.mean():.1%} · node & edge: {(mask_node & mask_edge).mean():.1%}"
)
```

```text
node: 78.5% · edge: 98.6% · node & edge: 78.5%
```

<details>
<summary>Result</summary>

It was option 2: `node & edge` keeps exactly the same as `node`. Every shot that
passes `node` already has all its bits flipped, so it also passes `edge`: the
`&` adds no filter. The strict strategy is `node`; `edge` is the permissive one.

</details>

## Did the result improve?

The guide compares the distribution with the ideal one, half `0000` and half
`1111`. Without postselection, the fidelity with the ideal distribution is
0.9385; with postselection, 0.9316: in this case, slightly worse.

The lesson is important: postselection can improve results a lot when there are
non-Markovian errors, but it is not a complete solution, it costs shots, and you
must check its effect in each case. Report the fraction kept and compare with
and without filtering.

**Think.** `mask[i]` is `True` for one of your shots. What does it mean?

<details>
<summary>Answer</summary>

That the shot passed the checks and is kept. The mask does not correct the bit
or rerun anything: the shot already happened.

</details>

**Think.** Of the two strategies, which keeps more samples?

<details>
<summary>Answer</summary>

`edge`, because it is more permissive: `node` discards for any qubit that fails,
and every shot that passes `node` also passes `edge`.

</details>

## Your turn

Three exercises. Compute the GHZ fidelity with the shots a mask keeps. Write the
`node` mask, which requires every bit to pass the check. Write the `edge` mask,
which requires one bit to pass on each edge.

```exercise
filtered-fidelity
node-mask
edge-mask
```

## To think about

- With a 10% readout error, fewer than half of the shots survive. What
  information do you lose by discarding them, and how would you tell whoever
  reads your result?
- The guide showed a case where filtering made the fidelity slightly worse. What
  checks would you run before using postselection on your Ising chain?

## Summary

- The bit-flip checks (measure, slow X, measure again) detect some slow
  fluctuations and correlated errors.
- They can be added to the circuit on active qubits and on their connected
  spectators, with `AddSpectatorMeasures` and `AddPostSelectionMeasures`.
- `PostSelector.compute_mask` produces a mask per shot: `True` keeps and `False`
  discards; `node` is strict and `edge` is permissive.
- Filtering can help, but it costs shots and does not correct every error:
  measure how much you discard and compare with and without filtering.

To go further on your own:

- On a set of samples with pre and post checks, compare the `node` and `edge`
  strategies and report the fraction each one keeps.
- Original guide:
  [post-selection](https://quantum.cloud.ibm.com/docs/en/guides/post-selection).
