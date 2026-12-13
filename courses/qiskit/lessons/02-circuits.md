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
case $U(\pi, 0, \pi)$:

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

<details>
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

<details>
<summary>Result</summary>

3. Layer 1: H, X and Y at once, on different qubits. Layer 2: the CX between 0
   and 1, with the Z on qubit 2 in parallel. Layer 3: the H on qubit 1, which
   waits for the CX. If you said 6, you counted gates, not layers.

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

<details>
<summary>Answer</summary>

3. Layer 1: the H. Layer 2: the first CX. Layer 3: the second CX, and the X on
   qubit 0 fits in the same layer because it uses another qubit.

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

## Your turn

Three exercises: predict the depth of a circuit by reading its instruction list,
prepare a 6-qubit GHZ in fewer layers, and derive 21 circuits from a single one
with a parameter.

```exercise
depth-bet
shallower-ghz
theta-family
```

## To think about

- Why does a real quantum computer care more about depth than about the total
  number of gates?
- In your Ising project, each time step is the same circuit with other angles.
  How would you use `compose` and `Parameter` to build 10 steps?

## Summary

- A circuit is a collection of qubits plus a list of instructions, in `data`.
- `append`, `compose`, `to_instruction`, `to_gate().control()` and `decompose`
  combine and organize circuits.
- `depth()` counts parallel layers, not gates.
- `Parameter` and `assign_parameters`: optimize once, run many times.

To go further on your own:

- Build a 5-qubit GHZ, convert it with `to_gate()` and use it twice in a
  10-qubit circuit with `append`. Compare `depth()` before and after
  `decompose()`.
- Create a circuit with two parameters $\theta$ and $\phi$ and generate a $10
  \times 10$ grid of variants with `assign_parameters`.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/construct-circuits).
