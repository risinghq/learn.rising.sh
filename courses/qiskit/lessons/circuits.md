# Build circuits

You already built a Bell state with `h`, `cx` and `measure_all`. Now you will
see what a `QuantumCircuit` stores inside, how to combine circuits into larger
ones, and how to use parameters so you do not rebuild the same circuit a hundred
times.

You need the previous lesson: `QuantumCircuit`, basic gates, `measure_all` and
`StatevectorSampler`.

## What a circuit stores

A `QuantumCircuit` is a collection of qubits and classical bits plus a list of
instructions. `QuantumCircuit(2)` creates two qubits, from qubit 0 to qubit 1.

You can also group them into named registers, `QuantumRegister` and
`ClassicalRegister`, and combine several in one circuit. `find_bit` gives the
global index of a bit and the register it belongs to:

```python
from qiskit import QuantumCircuit
from qiskit.circuit import QuantumRegister, ClassicalRegister

qr1 = QuantumRegister(2, "qreg1")
qr2 = QuantumRegister(1, "qreg2")
cr1 = ClassicalRegister(3, "creg1")
combined = QuantumCircuit(qr1, qr2, cr1)

bit = combined.find_bit(qr2[0])
print("Index:", bit.index)
print("Register:", bit.registers)
```

```text
Index: 2
Register: [(QuantumRegister(1, 'qreg2'), 0)]
```

The only qubit of `qreg2` is qubit 2 of the circuit: registers are concatenated
in the order you pass them.

## The instruction list

Each gate you add stays in the circuit's `data` list. Each element is a
`CircuitInstruction`: an operation and the qubits it acts on. Operations can
carry a definition in terms of more basic gates. X, for example, is the special
case $U ( pi , 0 , pi )$:

```python
qc = QuantumCircuit(2)
qc.x(0)
print(qc.data[0].operation.name, qc.data[0].qubits)
print(qc.data[0].operation.definition)
```

```text
x (<Qubit register=(2, "q"), index=0>,)
   ┌──────────┐
q: ┤ U(π,0,π) ├
   └──────────┘
```

A design difference worth remembering: instructions are fixed, and their methods
return new instructions. Circuits are built line by line, and most of their
methods modify them.

## Combine circuits

`append` adds any instruction, with the list of qubits it acts on. `compose`
joins two circuits, choosing which qubits each one lands on:

```python
from qiskit.circuit.library import HGate

qc.append(HGate(), [0])

qc_a = QuantumCircuit(4)
qc_a.x(0)
qc_b = QuantumCircuit(2, name="qc_b")
qc_b.y(0)
qc_b.z(1)
combined = qc_a.compose(qc_b, qubits=[1, 3])
print(combined.draw())
```

```text
     ┌───┐
q_0: ┤ X ├
     ├───┤
q_1: ┤ Y ├
     └───┘
q_2: ─────
     ┌───┐
q_3: ┤ Z ├
     └───┘
```

The circuit `qc_b` landed on qubits 1 and 3 of `qc_a`. Careful: `compose`
returns a new circuit and modifies neither of the two, unless you pass
`inplace=True`.

To organize a large circuit you can package it: `to_instruction` turns a circuit
into a single instruction that fits in `append`. If the circuit is unitary,
`to_gate` turns it into a gate, which has extra methods. `control`, for example,
adds a control qubit:

```python
inst = qc_b.to_instruction()
qc_a.append(inst, [1, 3])

gate = qc_b.to_gate().control()
qc_a.append(gate, [0, 1, 3])
print(qc_a.draw())
```

```text
       ┌───┐
q_0: ──┤ X ├──────■────
     ┌─┴───┴─┐┌───┴───┐
q_1: ┤0      ├┤0      ├
     │       ││       │
q_2: ┤  qc_b ├┤  qc_b ├
     │       ││       │
q_3: ┤1      ├┤1      ├
     └───────┘└───────┘
```

The second `qc_b` box acts only when qubit 0 is 1. To see what is inside a box,
`decompose` expands each instruction into its definition and returns a new
circuit:

```python
print(qc_a.decompose().draw())
```

```text
     ┌──────────┐
q_0: ┤ U(π,0,π) ├─────────■─────────■───────
     └──┬───┬───┘┌─────┐┌─┴─┐┌───┐  │
q_1: ───┤ Y ├────┤ Sdg ├┤ X ├┤ S ├──┼───────
        └───┘    └─────┘└───┘└───┘  │
q_2: ───────────────────────────────┼───────
        ┌───┐     ┌───┐           ┌─┴─┐┌───┐
q_3: ───┤ Z ├─────┤ H ├───────────┤ X ├┤ H ├
        └───┘     └───┘           └───┘└───┘
```

**Think.** `a = QuantumCircuit(2)`, `b.h(0)`, `c = a.compose(b)`. How many
instructions does `a` have?

<details data-kind="number" data-answer="0">
<summary>Answer</summary>

Zero. `compose` returns a new circuit, `c`, that carries the H. `a` is not
modified, unless you pass `inplace=True`.

</details>

## Depth

The depth of a circuit counts how many layers of gates, run in parallel, it
takes to complete it. Two gates on different qubits fit in the same layer; on
the same qubit, they go one after the other.

### Before you compute it, make a bet

This circuit has six gates: an H on qubit 0, an X on qubit 1, a Y on qubit 2, a
CX from 0 to 1, a Z on qubit 2 and another H on qubit 1. What does `qc.depth()`
return?

<details data-kind="number" data-answer="3">
<summary>Result</summary>

The depth is 3. Layer 1: H, X and Y at once, on different qubits. Layer 2: the
CX between 0 and 1, with the Z on qubit 2 in parallel. Layer 3: the H on qubit
1, which waits for the CX. If you said 6, you counted gates, not layers.

</details>

```python
qc = QuantumCircuit(3)
qc.h(0)
qc.x(1)
qc.y(2)
qc.cx(0, 1)
qc.z(2)
qc.h(1)
print(qc.draw())
print(qc.depth())
```

```text
     ┌───┐
q_0: ┤ H ├──■───────
     ├───┤┌─┴─┐┌───┐
q_1: ┤ X ├┤ X ├┤ H ├
     ├───┤├───┤└───┘
q_2: ┤ Y ├┤ Z ├─────
     └───┘└───┘
3
```

Each gate takes some time, so the depth resembles the run time. That is why it
is one of the quantities that decide whether a circuit will work well on a noisy
device.

**Work it out.** And this one? `h(0)`, `cx(0, 1)`, `cx(1, 2)` and `x(0)`.

<details data-kind="number" data-answer="3">
<summary>Answer</summary>

The depth is 3. Layer 1: the H. Layer 2: the first CX. Layer 3: the second CX,
and the X on qubit 0 fits in the same layer because it uses another qubit.

</details>

## Depth on a device

A GHZ state on $n$ qubits can be written two ways. The chain entangles each
qubit with the next, `cx(0, 1)`, `cx(1, 2)` and so on, and is depth $n$. The
tree doubles the entangled group each layer: qubit 0 entangles qubit 1, then 0
and 1 entangle 2 and 3, then those four entangle the next four. It is depth $1 +
ceil(log_2 n)$, which is 5 at 16 qubits against the chain's 16.

The depth you count is the circuit as written. A device runs another circuit.
IBM's Heron chips connect each qubit to two or three neighbours on a heavy-hex
lattice, and their basic two-qubit gate is CZ. The transpiler rewrites each CX
as a CZ between single-qubit gates. When two qubits are not neighbours, it
inserts a SWAP, which costs three CZ.

```figure
ghz-depth
```

The chain only ever pairs neighbours, so it maps onto a line of the lattice with
one CZ per CX. The tree's long-range pairs need SWAPs. From 6 qubits on, it
costs more CZ than the chain, and by 16 it needs about twice as many. The median
CZ on FakeFez fails 0.39% of the time. The tree finishes sooner, but the CZ
count decides. Run both on FakeFez's noise model with 4000 shots, and count the
shots that land on all zeros or all ones:

| Qubits | Chain CZ | Chain correct | Tree CZ | Tree correct |
| -----: | -------: | ------------: | ------: | -----------: |
|      4 |        3 |         0.973 |       3 |        0.975 |
|      8 |        7 |         0.930 |      10 |        0.908 |
|     12 |       11 |         0.896 |      23 |        0.841 |
|     16 |       15 |         0.840 |      31 |        0.797 |

Depth is a good first estimate of cost on a small circuit. On a device, check
`count_ops()` on the transpiled circuit too: the two-qubit gate count after
routing is the number that decides.

**Think.** On a processor where every qubit connects to every other, as in some
trapped-ion machines, which GHZ circuit would you run at 16 qubits, and why?

<details data-kind="written" data-id="ghz-all-to-all">
<summary>Answer</summary>

The tree. With no SWAPs to add, both circuits use 15 two-qubit gates, so the
gate errors are about equal. The tree finishes in 5 layers instead of 16, so its
qubits have less time to decay. It only wins if the machine can run gates on
different pairs at the same time.

- Picks the tree.
- Says that without SWAPs both use the same number of two-qubit gates.
- Says the lower depth leaves the qubits less time to decay.

</details>

## Circuits with parameters

Many algorithms run many variants of the same circuit, and building and
optimizing each one would be expensive. A `Parameter` is a number not yet
defined: you build and optimize the circuit once, with the parameter inside, and
`assign_parameters` gives it a concrete value just before you run.

```python
from qiskit.circuit import Parameter
from qiskit.transpiler import generate_preset_pass_manager

angle = Parameter("angle")
qc = QuantumCircuit(1)
qc.rx(angle, 0)
qc = generate_preset_pass_manager(optimization_level=3, basis_gates=["u", "cx"]).run(qc)

circuits = [qc.assign_parameters({angle: v}) for v in range(100)]
print(qc.parameters)
```

```text
ParameterView([Parameter(angle)])
```

This way you generate a hundred variants in a loop without optimizing again. The
`parameters` attribute lists the parameters that are still free.

The saving grows with the circuit. A 20-qubit `efficient_su2` ansatz with three
repetitions has 160 parameters. Transpiling it for FakeFez takes about 38 ms;
assigning all 160 values takes 0.35 ms. An optimizer that tries 1000 points
spends 38 seconds if it transpiles each one and under half a second if it
transpiles once.

Library circuits come with default parameter names, such as `x[0]`. To rename
them, create a `ParameterVector` with the prefix you want and assign it with
`assign_parameters`:

```python
from qiskit.circuit import ParameterVector
from qiskit.circuit.library import z_feature_map

feature = z_feature_map(2)
print(feature.parameters)
feature = feature.assign_parameters(parameters=ParameterVector("hi", 2))
print(feature.parameters)
```

```text
ParameterView([ParameterVectorElement(x[0]), ParameterVectorElement(x[1])])
ParameterView([ParameterVectorElement(hi[0]), ParameterVectorElement(hi[1])])
```

## What goes wrong

- **`compose` and `assign_parameters` return a new circuit.** `a.compose(b)` on
  its own line leaves `a` as it was; write `a = a.compose(b)`. The same holds
  for `assign_parameters`: the original keeps its free parameters.
- **The smaller circuit goes on the right.**
  `QuantumCircuit(2).compose(QuantumCircuit(3))` raises
  `CircuitError: Cannot compose onto a circuit with fewer qubits (3 > 2).`
  Compose the small circuit onto the large one, and pass `qubits=` to choose
  where it lands.
- **Two parameters with the same name.** `Parameter("t")` created twice gives
  two different objects. Putting both in one circuit raises
  `CircuitError: name conflict adding parameter 't'`. Create each parameter once
  and reuse the object.
- **A free parameter at run time.** Sending a circuit with an unbound parameter
  to a sampler raises
  `ValueError: The number of values (0) does not match the number of parameters (1)`.
  Assign it first, or pass the values in the pub: `sampler.run([(qc, [0.5])])`.
- **Depth read as cost.** `depth()` counts the circuit you wrote. On a device,
  routing adds SWAPs. Transpile first, then read `depth()` and `count_ops()`.

```exercise
depth-bet
shallower-ghz
theta-family
```

## Summary

- A circuit is a collection of qubits plus a list of instructions, in `data`.
- `append`, `compose`, `to_instruction`, `to_gate().control()` and `decompose`
  combine and organize circuits.
- `depth()` counts parallel layers, not gates.
- On a device, routing adds SWAPs: the two-qubit gate count after transpile
  decides, and a shallow circuit can lose to a deep one.
- `Parameter` and `assign_parameters`: optimize once, run many times. For 160
  parameters, transpiling costs 38 ms and assigning 0.35 ms.

To go further on your own:

- Build a 5-qubit GHZ, convert it with `to_gate()` and use it twice in a
  10-qubit circuit with `append`. Compare `depth()` before and after
  `decompose()`.
- Create a circuit with two parameters $theta$ and $phi$ and generate a $10
  times 10$ grid of variants with `assign_parameters`.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/construct-circuits).
