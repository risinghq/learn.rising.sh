# Why you need to transpile

A circuit, as you write it, does not fit on a real chip. It uses gates that the
processor does not have and it joins qubits that are not connected. Transpiling
rewrites the circuit so that it fits a specific device and suffers as little
noise as possible.

You need to know how to build a `QuantumCircuit`. Everything runs on your
computer, with no account.

## The ISA circuit

You start with a circuit that uses whatever instructions are convenient. You end
with another one that uses only the instructions available on the chosen
backend. That result is an ISA circuit.

An ISA circuit meets two conditions:

- It contains only instructions that the backend's `Target` accepts: its basis
  gates, measurements, resets and control-flow operations.
- It respects the hardware connectivity, the `CouplingMap`: every two-qubit gate
  acts on a pair of qubits that are joined on the chip.

When you send a job to an IBM backend, the service requires the circuit to be
ISA.

## Passes and pass managers

The transpiler is modular. Each transformation is a pass, for example merging
consecutive gates on one qubit into a single gate. A `PassManager` holds a list
of passes and applies them in order: the output of one is the input of the next.
A `StagedPassManager` organizes several pass managers into stages.

The preset transpiler in Qiskit has six stages:

1. `init`: prepares the circuit, for example by converting gates on three or
   more qubits into gates on one and two.
2. `layout`: assigns each virtual qubit to a physical qubit of the chip.
3. `routing`: inserts SWAPs so that each two-qubit gate lands between neighbors.
4. `translation`: translates to the basis gates.
5. `optimization`: looks for more efficient decompositions.
6. `scheduling`: accounts for the idle times of each qubit.

Which passes are chained, and in what order, changes the result a lot.

**Think.** Your circuit has a `cx` between two qubits that the layout placed on
physical qubits 0 and 4 of a five-qubit chip. Its couplers are 0-1, 1-2, 1-3 and
3-4. Which stage makes it possible?

<details data-kind="written" data-id="routing-swaps">
<summary>Answer</summary>

Routing. Qubits 0 and 4 are not neighbors, so routing inserts SWAPs to bring
their states closer along the path 0-1-3-4.

- Names routing.
- Says the qubits are not neighbors.
- Says routing inserts SWAPs along the path.

</details>

## Transpile

The recommended way is to create a staged pass manager with
`generate_preset_pass_manager` and call its `run` method with the circuit. The
first argument is the optimization level, from 0 to 3. It is optional and
defaults to 2. A higher level gives better circuits and takes more time to
transpile.

The simpler alternative is the `transpile` function, which does the same thing
inside.

### Before you run it, bet

You will transpile the circuit of a Hadamard followed by a Toffoli for
`FakeFez`, a simulator with the basis gates of an IBM chip. Which gates are left
in the result?

<details>
<summary>Result</summary>

Only `cz`, `rz` and `sx`, the basis gates of `FakeFez`. The Hadamard and the
Toffoli disappear: neither is an instruction of the chip.

</details>

```python
from qiskit import QuantumCircuit, transpile
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

qc = QuantumCircuit(3)
qc.h(0)
qc.ccx(0, 1, 2)
backend = FakeFez()

pm = generate_preset_pass_manager(optimization_level=2, backend=backend)
isa = pm.run(qc)

isa2 = transpile(qc, backend, optimization_level=2)
print(sorted(isa.count_ops()))
```

```text
['cz', 'rz', 'sx']
```

Only basis gates of the chip are left.

**Think.** You have to transpile 10,000 small circuits as fast as possible and
quality is not critical. Which level do you pick?

<details data-kind="written" data-id="fast-level">
<summary>Answer</summary>

0 or 1. Low levels transpile fast. Level 3 gains quality in exchange for time.

- Picks level 0 or 1.
- Says low levels are fast.
- Says level 3 trades time for quality.

</details>

## What a gate costs

The chip has one two-qubit gate, `cz`. Every other two-qubit interaction is paid
for in CZs, and each CZ on `FakeFez` fails about 0.39% of the time, the median
of its calibration. An `sx` fails 0.023% of the time, 17 times less, so the CZ
count is the first number to read off a transpiled circuit.

A `cx` costs one CZ. A `ccx` costs seven. A multi-controlled X grows much
faster, because its decomposition needs more gates per control and the extra
qubits no longer fit on neighbors, so routing adds SWAPs at three CZs each. Move
the slider:

```figure
gate-cost
```

The figure counts only CZ errors. A circuit of 134 CZs already loses four runs
in ten before readout or idle errors are added.

The level changes the count too. Here is `synth_qft_full(n, do_swaps=False)`,
the QFT on n qubits without its final SWAPs, transpiled for `FakeFez` with
`seed_transpiler=1`. Each cell is the CZ count, then the CZ depth:

| n   | Level 0   | Level 1   | Level 2   | Level 3   |
| --- | --------- | --------- | --------- | --------- |
| 5   | 44, 32    | 35, 30    | 31, 28    | 31, 28    |
| 10  | 240, 124  | 195, 94   | 151, 90   | 142, 77   |
| 20  | 1382, 477 | 932, 270  | 663, 246  | 621, 209  |
| 30  | 3408, 821 | 2187, 337 | 1318, 298 | 1243, 290 |

At 30 qubits level 3 needs about a third of the CZs of level 0. It takes 0.13
seconds against 0.02. For one circuit that time is nothing. For 10,000 circuits
it is 20 minutes against 3.

## Ask the target

The `Target` does not only know which gates the chip understands. It knows on
which qubits it can apply each one. `instruction_supported` takes the name of
the gate and the tuple of its qubit indices, so it tells a `cz` between
neighbors from one between qubits with no edge:

```python
target = backend.target
print(target.instruction_supported("cz", (0, 1)))
print(target.instruction_supported("cz", (0, 2)))
```

```text
True
False
```

To walk through the instructions of a circuit you use `qc.data`. Each one brings
its operation and its qubits. They are `Qubit` objects, not indices. You ask for
the index with `find_bit`:

```python
for inst in qc.data:
    qubits = tuple(qc.find_bit(q).index for q in inst.qubits)
    print(inst.operation.name, qubits)
```

```text
h (0,)
ccx (0, 1, 2)
```

## What goes wrong

Three mistakes come up again and again. The first two stop with an error. The
third gives a wrong number and no error.

**Running a circuit that is not ISA.** A primitive bound to a backend checks the
circuit against the target and refuses it:

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_ibm_runtime import EstimatorV2, SamplerV2

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()
try:
    SamplerV2(mode=backend).run([bell])
except Exception as error:
    print(type(error).__name__)
    print(str(error).strip("'").split(". ")[0])
```

```text
IBMInputValueError
The instruction h on qubits (0,) is not supported by the target system
```

The fix is to transpile first.

**Keeping the observable of the logical circuit.** The transpiled circuit is as
wide as the chip, 156 qubits, and your two qubits now live on physical qubits 23
and 22. An observable written for two qubits no longer matches:

```python
bell.remove_final_measurements()
pm = generate_preset_pass_manager(2, backend, seed_transpiler=1)
isa = pm.run(bell)
print(isa.num_qubits, isa.layout.final_index_layout())

estimator = EstimatorV2(mode=backend)
estimator.options.default_shots = 4096
estimator.options.simulator.seed_simulator = 1
xx = SparsePauliOp("XX")
try:
    estimator.run([(isa, xx)])
except ValueError as error:
    print(error)
```

```text
156 [23, 22]
The number of qubits of the circuit (156) does not match the number of qubits of the ()-th observable (2).
```

**Padding the observable by hand.** The tempting fix is to add 154 identities so
the widths agree. The width is right, but the Paulis now sit on physical qubits
0 and 1, which the circuit never touched. `apply_layout` moves them to where the
layout put the qubits:

```python
padded = SparsePauliOp("I" * 154 + "XX")
mapped = xx.apply_layout(isa.layout)
for obs in (padded, mapped):
    print(round(float(estimator.run([(isa, obs)]).result()[0].data.evs), 2))
```

```text
-0.02
0.97
```

A Bell state has ⟨XX⟩ = 1. The padded observable measures two idle qubits and
reports almost zero, with no warning. The mapped one gives 0.97; the missing 3%
is the noise of `FakeFez`.

```exercise
cz-per-level
complete-pass-manager
is-isa
```

## To think about

- Why do you think IBM requires ISA circuits instead of transpiling them itself
  in every case?
- An `mcx` with 8 controls costs 442 CZs on `FakeFez`. With one extra clean
  ancilla qubit the decomposition can be linear in the number of controls. How
  would you check whether the ancilla pays for itself once routing is counted?
- The padded observable returned almost zero. Which observable would have
  returned a believable but still wrong value, and why is that worse?
- Your Ising project uses `rzz`, which `FakeFez` does not have. What will it
  turn into, and how will it affect the depth?

## Summary

- Transpiling adapts the circuit to a chip and optimizes it against noise.
- The result must be ISA: only instructions of the `Target`, respecting the
  `CouplingMap`.
- Passes are grouped into `PassManager`s, and these into six stages.
- The usual way is `generate_preset_pass_manager(level, backend).run(qc)`, or
  `transpile` directly.
- Count CZs: a `ccx` costs 7 and an `mcx` with 8 controls 442. Higher levels cut
  the count of a 30-qubit QFT to about a third.
- Map every observable with `apply_layout(isa.layout)`. Padding by hand fails
  silently.

To go further on your own:

- Transpile the circuit of the lesson for `FakeFez` at levels 0 to 3 and compare
  `count_ops()` and `depth()`.
- Time `pm.run(qc)` at each level for an `efficient_su2(50)`.
- Original guide:
  [transpile](https://quantum.cloud.ibm.com/docs/en/guides/transpile).
