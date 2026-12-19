# OpenQASM and saving circuits

OpenQASM, the open quantum assembly language, describes circuits as ordered
sequences of operations with parameters: gates, measurements and resets, plus
real-time classical computation. Its main role is to be the lingua franca
between tools: you can build a circuit with one, transpile with another and pass
it between them in OpenQASM.

You need `rising` with its `web` extra, which brings Qiskit and the OpenQASM 3
importer.

## The two versions

The most recent version, OpenQASM 3, added flow control with feedforward, gate
modifiers and pulse descriptions:

```text
OPENQASM 3;
include "stdgates.inc";
qubit[3] q;
bit[3] c;
h q[0];
for int k in [0:1] {
  cx q[k], q[k+1];
}
c = measure q;
```

## Import OpenQASM 2

To import OpenQASM 2 there are two functions: `qasm2.load`, which reads a file,
and `qasm2.loads`, which takes the program as text. This program creates a Bell
state and `loads` turns it into a `QuantumCircuit`:

```python
import qiskit.qasm2

program = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
h q[0];
cx q[0], q[1];
measure q -> c;
"""
circuit = qiskit.qasm2.loads(program)
print(circuit.count_ops())
```

```text
OrderedDict({'measure': 2, 'h': 1, 'cx': 1})
```

Qiskit treats the `qelib1.inc` file as the standard library, with exactly the
gates of the original OpenQASM 2 paper, and represents them with the gates of
its own library.

## Custom gates on import

Gates defined in the program with `gate` are imported, by default, as custom
gates. You can tell the importer which class to use with `CustomInstruction`:
the name, the number of parameters, the number of qubits and the constructor.
With `builtin=True`, the gate is available even if the program does not define
it, useful with platforms that treat their basis gates as built in.

There is a historical trap: the Qiskit exporter assumed that `qelib1` has more
gates than it has, such as `rxx`. An old file that uses it fails to import:

```python
old = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
rxx(0.5) q[0], q[1];
"""
try:
    qiskit.qasm2.loads(old)
except qiskit.qasm2.QASM2ParseError as error:
    print("Error:", str(error).splitlines()[0])
legacy = qiskit.qasm2.loads(old, custom_instructions=qiskit.qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
print(dict(legacy.count_ops()))
```

```text
Error: "<input>:5,0: 'rxx' is not defined in this scope"
{'rxx': 1}
```

To reread those files, pass `LEGACY_CUSTOM_INSTRUCTIONS`. You can also add
classical functions of your own with `CustomClassical` and turn on strict mode,
which follows the specification to the letter:

```python
import math
from qiskit.circuit.library import RZXGate

customs = [qiskit.qasm2.CustomInstruction("rzx", 1, 2, RZXGate)]
qiskit.qasm2.loads(program, custom_instructions=customs)
qiskit.qasm2.loads(
    program, custom_classical=[qiskit.qasm2.CustomClassical("arctan", 2, math.atan2)], strict=False
)
```

### Before you export, bet

In OpenQASM 2 a measurement is written with an arrow,
`measure q[0] -> meas[0];`. You will export the same circuit to OpenQASM 3. How
do you think the measurement of the first qubit will be written?

<details>
<summary>Result</summary>

As an assignment: `meas[0] = measure q[0];`. The arrow disappears and the bit
receives the result of `measure`.

</details>

## Export

`qasm2.dumps` returns the text and `qasm2.dump` writes it to a file. The same
goes for `qasm3`:

```python
from qiskit import QuantumCircuit, qasm3

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
print(qasm3.dumps(qc))
```

```text
OPENQASM 3.0;
include "stdgates.inc";
bit[2] meas;
qubit[2] q;
h q[0];
cx q[0], q[1];
barrier q[0], q[1];
meas[0] = measure q[0];
meas[1] = measure q[1];
```

Notice the differences: registers are declared with `qubit` and `bit`, and
measurement is an assignment.

## Import OpenQASM 3

To import OpenQASM 3 you need an extra package, `qiskit-qasm3-import`; this part
is still experimental and may change:

```sh
$ pip install qiskit-qasm3-import
```

The functions are the same, `load` and `loads`. The importer understands inputs,
aliases with `let`, custom gates with modifiers such as `ctrl` or `inv`, `while`
loops and `if`:

```python
import qiskit.qasm3

circuit3 = qiskit.qasm3.loads("""
OPENQASM 3.0;
include "stdgates.inc";
qubit[2] q;
bit[2] c;
h q[0];
cx q[0], q[1];
c = measure q;
""")
print(circuit3.num_qubits, circuit3.num_clbits)
```

```text
2 2
```

## What works where

The OpenQASM 3 feature table separates two things: whether the SDK can represent
a feature and whether the IBM service can run it on hardware:

| Feature                                                      | SDK     | IBM QPU |
| ------------------------------------------------------------ | ------- | ------- |
| comments, `bit`, `barrier`, `delay`, `U`, `reset`, `measure` | yes     | yes     |
| `if` / `else`                                                | yes     | yes     |
| `while`, `else if`, `box`, `ctrl @`, `inv @`, `gphase`       | partial | no      |
| `for`                                                        | partial | no      |
| `int`, `uint`, `bool`, comparisons                           | partial | yes     |
| `stretch`                                                    | partial | partial |

Custom gates and modifiers are resolved when transpiling to the backend's ISA.
The `int`, `uint` or `bool` types, which the importer does not read yet, do run
on hardware if you build them from Python. And note that nested flow control,
such as an `if` inside another `if`, cannot run on hardware.

**Think.** Your circuit has an `if` inside another `if`. Can it run on IBM
hardware?

<details data-kind="written" data-id="nested-if">
<summary>Answer</summary>

No: nested flow control, including `else if`, can be represented in Qiskit but
not run on hardware.

- Answers no.
- Says nested flow control, including `else if`, is not supported on hardware.
- Notes Qiskit can still represent it.

</details>

### Before you save with QPY, bet

To save a circuit exactly as it is, with all its Qiskit objects, use QPY, the
binary serialization format. `qpy.dump` writes a circuit to a file opened in
binary mode and `qpy.load` reads it back. What do you think `qpy.load` returns?

<details>
<summary>Result</summary>

A list of circuits, even if you saved only one. You have to take element zero.

</details>

## Save circuits with QPY

`qpy.dump` writes one or several circuits to a file opened in binary mode,
`qpy.dump(qc, file)`, and `qpy.load` reads them. A QPY file can be read with
newer versions of Qiskit, though not necessarily with older versions.

You do not always want a file on disk: sometimes the bytes go to a database or a
network. `io.BytesIO` is a file that lives in memory, and `dump` accepts it like
any other:

```python
import io
from qiskit import qpy

buffer = io.BytesIO()
qpy.dump(qc, buffer)
data = buffer.getvalue()
print(type(data).__name__, len(data) > 0)

restored = qpy.load(io.BytesIO(data))
print(type(restored).__name__, restored[0] == qc)
```

```text
bytes True
list True
```

The answer of `load` is always a list: that confirms your bet.

**Think.** You want to save a circuit with parameters and flow control to keep
working with Qiskit tomorrow. Which format keeps everything most faithfully?

<details data-kind="written" data-id="save-format">
<summary>Answer</summary>

QPY: it saves the complete Qiskit object. OpenQASM is ideal for exchanging with
other tools, but not everything round-trips the same.

- Names QPY.
- Says it saves the complete Qiskit object.
- Says OpenQASM suits exchange with other tools but may not round-trip
  everything.

</details>

## What survives the trip

"Not everything round-trips the same" can be measured. Write four circuits in
each format, read them back and compare with the original:

```python
from qiskit.circuit import Parameter
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

angle = QuantumCircuit(1)
angle.rz(math.pi / 7, 0)

parameter = QuantumCircuit(1)
parameter.rz(Parameter("theta"), 0)

phase = QuantumCircuit(1, global_phase=0.5)
phase.h(0)

pm = generate_preset_pass_manager(
    optimization_level=1,
    basis_gates=["rz", "sx", "cz"],
    coupling_map=CouplingMap.from_line(4),
    initial_layout=[2, 3],
)
transpiled = pm.run(qc)


def through_qasm2(circuit):
    try:
        return qiskit.qasm2.loads(qiskit.qasm2.dumps(circuit)) == circuit
    except qiskit.qasm2.QASM2Error as error:
        return error.message.splitlines()[0]


def through_qpy(circuit):
    file = io.BytesIO()
    qpy.dump(circuit, file)
    file.seek(0)
    return qpy.load(file)[0] == circuit


print("angle:", through_qasm2(angle), through_qpy(angle))
print("parameter:", through_qasm2(parameter), through_qpy(parameter))
print("phase:", through_qasm2(phase), through_qpy(phase))
print("transpiled:", through_qasm2(transpiled), through_qpy(transpiled))
```

```text
angle: True True
parameter: Cannot represent circuits with unbound parameters in OpenQASM 2. True
phase: False True
transpiled: <input>:6,0: 'sx' is not defined in this scope True
```

QPY returns the same circuit four times. OpenQASM 2 does it once, and fails in
three different ways:

- The parameter fails on **export**. You notice at once. OpenQASM 3 does write
  it, as `input float[64] theta;`.
- The transpiled circuit fails on **import**: the text is written, and the error
  waits until someone reads it.
- The phase fails **in silence**. The text has no place for a global phase, so
  it disappears. It changes no measurement of this circuit, but it does matter
  if you later turn the circuit into a controlled gate.

The faithful format costs space. A circuit of 1000 `rz` gates takes 29 kB as
OpenQASM and 61 kB as QPY.

## What goes wrong

**You lose the layout.** A transpiled circuit remembers which physical qubit
holds each of yours. Observables need that to be mapped with `apply_layout`.
Text does not keep it, even when you help the importer with the missing gates:

```python
text = qiskit.qasm2.dumps(transpiled)
from_text = qiskit.qasm2.loads(text, custom_instructions=qiskit.qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
print(transpiled.layout.final_index_layout(), from_text.layout)
```

```text
[2, 3] None
```

Your two qubits are on 2 and 3, and the circuit read from text no longer knows
it. Save transpiled circuits with QPY, or write down the layout yourself.

**You save only the QPY file.** An older Qiskit may not read it, and another
tool cannot. Keep the program that builds the circuit and its Qiskit version
next to the file.

**You check the round trip by counting gates.** The circuit with the phase has
the same gates before and after. Compare with `==`, which also looks at angles,
qubits and the phase.

**You open a QPY file from a stranger.** It is a binary format read by a parser.
Treat it like any other file you did not ask for: prefer the text, which you can
read before loading.

```exercise
qasm-instruction-count
legacy-qasm
qpy-round-trip
exact-text
```

## To think about

- When would you choose OpenQASM and when QPY to save a circuit? Answer
  according to who will read it.
- You want to save the Trotter circuit of your project to run it later on real
  hardware. Which format would you use, and what could go wrong if you choose
  the other?

## Summary

- OpenQASM is the lingua franca between tools, in versions 2 and 3.
- `qasm2.loads`/`load`/`dumps`/`dump`, with `CustomInstruction`,
  `LEGACY_CUSTOM_INSTRUCTIONS` and `strict` for the hard cases.
- `qasm3.dumps`/`dump` export; importing requires `qiskit-qasm3-import`.
- QPY (`qpy.dump`, `qpy.load`) saves the complete object; `load` returns a list.

To go further on your own:

- Export to OpenQASM 3 a circuit with `if_test` and read how the `if` block
  looks.
- Copy the OpenQASM 3 program from the original guide, with `input`, `let` and
  `while`, and load it with `qasm3.loads`.
- Original guides:
  [introduction-to-qasm](https://quantum.cloud.ibm.com/docs/en/guides/introduction-to-qasm)
  ·
  [interoperate-qiskit-qasm2](https://quantum.cloud.ibm.com/docs/en/guides/interoperate-qiskit-qasm2)
  ·
  [interoperate-qiskit-qasm3](https://quantum.cloud.ibm.com/docs/en/guides/interoperate-qiskit-qasm3)
  ·
  [qasm-feature-table](https://quantum.cloud.ibm.com/docs/en/guides/qasm-feature-table)
  · [save-circuits](https://quantum.cloud.ibm.com/docs/en/guides/save-circuits).
