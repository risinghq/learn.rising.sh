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
physical qubits 0 and 4 of a T-shaped chip, where 4 is only a neighbor of 3.
Which stage makes it possible?

<details>
<summary>Answer</summary>

Routing. Qubits 0 and 4 are not neighbors, so routing inserts SWAPs to bring
their states closer along the path 0-1-3-4.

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

<details>
<summary>Answer</summary>

0 or 1. Low levels transpile fast. Level 3 gains quality in exchange for time.

</details>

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

## Your turn

Three exercises. Transpile the circuit of the lesson at each level and compare
the `cz`. Fix a pass manager that is missing the backend. Write the function
that decides whether a circuit is ISA by asking the `Target`.

```exercise
cz-per-level
complete-pass-manager
is-isa
```

## To think about

- Why do you think IBM requires ISA circuits instead of transpiling them itself
  in every case?
- Your Ising project uses `rzz`, which `FakeFez` does not have. What will it
  turn into, and how will it affect the depth?

## Summary

- Transpiling adapts the circuit to a chip and optimizes it against noise.
- The result must be ISA: only instructions of the `Target`, respecting the
  `CouplingMap`.
- Passes are grouped into `PassManager`s, and these into six stages.
- The usual way is `generate_preset_pass_manager(level, backend).run(qc)`, or
  `transpile` directly.

To go further on your own:

- Transpile the circuit of the lesson for `FakeFez` at levels 0 to 3 and compare
  `count_ops()` and `depth()`.
- Time `pm.run(qc)` at each level for an `efficient_su2(50)`.
- Original guide:
  [transpile](https://quantum.cloud.ibm.com/docs/en/guides/transpile).
