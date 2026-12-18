# The circuit library

The Qiskit circuit library is a collection of ready-made blocks: it saves you
research, writing and debugging time. Here you walk through its families.

You need to know how to build circuits with gates and compose them.

The library includes popular circuits, circuits that are hard to simulate
classically, circuits that benchmark hardware performance and even arithmetic.

## Standard gates

The library also holds the standard gates: from the fundamental ones, like
`UGate`, to many-qubit gates that you would normally build from one- and
two-qubit gates. To add an imported gate you use `append`: first the gate, then
the list of qubits.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import HGate, MCXGate

qc = QuantumCircuit(4)
qc.append(HGate(), [0])
qc.append(MCXGate(3), [0, 1, 2, 3])
print(qc.draw())
```

```text
     ┌───┐
q_0: ┤ H ├──■──
     └───┘  │
q_1: ───────■──
            │
q_2: ───────■──
          ┌─┴─┐
q_3: ─────┤ X ├
          └───┘
```

`MCXGate(3)` is an X with three controls.

## N-local circuits

N-local circuits alternate layers of single-qubit rotations with layers of
entangling gates. They are used a lot in variational algorithms, because they
produce a wide variety of states: the algorithm tunes the angles until it finds
the state it wants.

```python
from qiskit.circuit.library import n_local

two_local = n_local(3, "rx", "cz")
```

### Before you count them, place a bet

By default the block repeats several times. How many parameters do you think
`two_local` has?

<details>
<summary>Result</summary>

Twelve. The block repeats three times and ends with a layer of rotations: four
layers of three angles. If you said nine, you forgot the final layer.

</details>

```python
print(two_local.num_parameters)
bound = two_local.assign_parameters({p: 0 for p in two_local.parameters})
print(bound.count_ops())
print(n_local(3, "rx", "cz", reps=1, entanglement="linear").count_ops())
```

```text
12
OrderedDict({'rx': 12, 'cz': 9})
OrderedDict({'rx': 6, 'cz': 2})
```

As with any circuit with parameters, you assign the angles with a dictionary
from parameter to number. `reps` sets the repetitions and `entanglement` the way
of entangling: `"full"` connects all pairs, as in the nine `cz` above, and
`"linear"` only neighbors.

Move the slider to change the repetitions: the rotation layers are always one
more, and the parameters grow with them.

```figure
n-local
```

**Compute.** How many parameters does `n_local(5, "ry", "cz", reps=2)` have?

<details>
<summary>Answer</summary>

15: with `reps=2` there are three rotation layers, one more than the
repetitions, of five angles each: $3 dot 5 = 15$.

</details>

## Encoding data

Encoding circuits load classical data into quantum states, for quantum machine
learning. There are three strategies:

- **Amplitude**: each number goes into the amplitude of a basis state. It stores
  $2^n$ numbers in $n$ qubits, but preparing it can cost a very deep circuit.
- **Basis**: the integer $k$ is encoded by preparing the state $| k chevron.r$.
- **Angle**: each number is the angle of a rotation. On current computers it is
  widely used, for example with `zz_feature_map`.

```python
from qiskit.circuit.library import zz_feature_map

features = [0.2, 0.4, 0.8]
feature_map = zz_feature_map(feature_dimension=len(features))
print(feature_map.num_parameters)
encoded = feature_map.assign_parameters(features)
print(encoded.count_ops())
```

```text
3
OrderedDict({'p': 12, 'cx': 12, 'h': 6})
```

## Time evolution

Time evolution circuits simulate how a state changes under a Hamiltonian. They
serve to study heat transport or phase transitions, and they are the basis of
chemistry states and of the QAOA algorithm. `PauliEvolutionGate` builds the gate
$e^(- i H t)$:

```python
from qiskit.circuit.library import PauliEvolutionGate
from qiskit.quantum_info import SparsePauliOp

state = QuantumCircuit(3)
state.h(1)
hamiltonian = SparsePauliOp(["ZZI", "IZZ"])
evolution = PauliEvolutionGate(hamiltonian, time=1)
state.compose(evolution, inplace=True)
print(state.count_ops())
```

```text
OrderedDict({'h': 1, 'PauliEvolution': 1})
```

## Benchmark circuits

Other circuits measure how well hardware works, or how hard a problem is.
Quantum volume runs random circuits of a certain kind: the larger the circuit
the computer runs well, the higher the score. IQP circuits, hard to simulate
classically, put diagonal gates between two layers of Hadamards. And there are
more, like the Grover operator and the Fourier checking circuit.

```python
from qiskit.circuit.library import quantum_volume

qv = quantum_volume(4)
print(qv.count_ops())
```

```text
OrderedDict({'unitary': 8})
```

## Arithmetic

The library also has arithmetic circuits, useful in amplitude estimation or in
the HHL algorithm. `FullAdderGate(3)` adds two three-bit numbers, `a` and `b`,
and leaves the result in register `b`, with one carry-in qubit and one carry-out
qubit.

### Before you measure, place a bet

We prepare $a = 6$ and $b = 5$, which add up to 11. Since `b` has only three
bits, which number do you expect to read when you measure `b` together with
`cout` in a four-bit register?

<details>
<summary>Result</summary>

Eleven. The three low bits stay in `b` and the fourth, the carry, in `cout`. If
we measured only `b`, it would come out 3.

</details>

```python
from qiskit import ClassicalRegister, QuantumRegister
from qiskit.circuit.library import FullAdderGate
from qiskit.primitives import StatevectorSampler

cin = QuantumRegister(1, "cin")
a = QuantumRegister(3, "a")
b = QuantumRegister(3, "b")
cout = QuantumRegister(1, "cout")
res = ClassicalRegister(4, "res")
circuit = QuantumCircuit(cin, a, b, cout, res)
circuit.initialize(6, a)
circuit.initialize(5, b)
circuit.append(FullAdderGate(3), circuit.qubits)
circuit.measure([*b, *cout], res)

result = StatevectorSampler(seed=7).run([circuit], shots=1024).result()
print(result[0].data.res.get_int_counts())
```

```text
{11: 1024}
```

The adder expects the qubits in the order `cin`, `a`, `b`, `cout`.
`initialize(6, a)` prepares the state $| 6 chevron.r$ of register `a`, and
measuring `[*b, *cout]` joins the three bits of `b` with the carry.

## What one box costs

A library block enters the circuit as a single box. `depth()` and `count_ops()`
count boxes, not the gates the hardware runs. Transpile the adder to a basis of
CX and one-qubit gates to see its real size:

```python
from qiskit import transpile

box = QuantumCircuit(8)
box.append(FullAdderGate(3), range(8))
flat = transpile(box, basis_gates=["cx", "rz", "sx", "x"], optimization_level=1, seed_transpiler=1)
print(box.depth(), box.count_ops())
print(flat.depth(), flat.count_ops()["cx"])
```

```text
1 OrderedDict({'FullAdder': 1})
89 49
```

The box of depth 1 is 49 CX in 89 layers. The CX count decides whether a block
can run, because every two-qubit gate on current hardware fails a fraction of a
percent of the time. At 0.3% per CX, a run of $c$ gates has no two-qubit error
with probability $0.997^c$. That is 74% for 100 CX and 48% for 247.

Pick a block and move the slider:

```figure
library-cost
```

The three blocks grow at different rates. The Fourier transform grows as $n^2$:
105 CX at 10 qubits. The multi-controlled X also grows close to $n^2$: 290 CX
with nine controls. Amplitude encoding doubles with each qubit, because it
writes $2^n$ amplitudes. Loading 1,024 numbers into 10 qubits takes 1,013 CX,
and only $0.997^1013 approx 5%$ of runs finish clean.

These counts assume that any two qubits can share a CX. On a device whose qubits
form a line, the transpiler adds SWAPs. At 8 qubits, the counts rise from 247 to
697 for amplitude encoding, from 68 to 170 for the Fourier transform and from
170 to 410 for the multi-controlled X.

## What goes wrong

Only one of these mistakes raises an error:

```python
from qiskit.circuit.library import StatePreparation

swapped = QuantumCircuit(cin, a, b, cout, res)
swapped.initialize(6, a)
swapped.initialize(5, b)
swapped.append(FullAdderGate(3), [*a, *cin, *b, *cout])
swapped.measure([*b, *cout], res)
print(StatevectorSampler(seed=7).run([swapped], shots=1024).result()[0].data.res.get_int_counts())

try:
    StatePreparation([1, 1])
except Exception as error:
    print(error)

for entanglement in ("full", "linear"):
    print(entanglement, n_local(16, "ry", "cz", entanglement=entanglement).count_ops()["cz"])
```

```text
{8: 1024}
'Sum of amplitudes-squared is not 1, but 1.4142135623730951.'
full 360
linear 45
```

- **Qubits in the wrong roles.** `append` maps qubits by position. With `a`
  listed before `cin`, the adder reads the carry-in from `a` and the sum comes
  out 8, with no error. Check the order the block's documentation gives.
- **A vector that is not normalized.** Amplitude encoding needs $sum_k |v_k|^2 =
  1$. Divide by the norm before you build the block: this is the one mistake
  that raises.
- **Full entanglement by default.** `n_local` connects every pair in each
  repetition: 360 CZ at 16 qubits and three repetitions, against 45 for
  `"linear"`. It grows as $n^2$, and on real hardware each distant pair also
  needs SWAPs.
- **Trusting `depth()` on boxes.** The adder above reports depth 1. Compare
  blocks only after `transpile`.

```exercise
nlocal-parameters
cheap-nlocal
add-integers
```

## To think about

- Why does the final rotation layer not get entanglement after it?
- To load 1,024 numbers into 10 qubits only amplitude encoding works, at 1,013
  CX. Angle encoding uses one qubit per number. When is the wider circuit the
  better trade?

## Summary

- Standard gates are added with `append`.
- N-local and encoding circuits carry parameters: the rotation layers are one
  more than the repetitions.
- There are time evolution circuits (`PauliEvolutionGate`) and benchmark
  circuits (`quantum_volume`).
- And even arithmetic: `FullAdderGate` adds registers, with the carry in `cout`.

To go further on your own:

- Draw `n_local(3, "ry", "cx", entanglement="linear", reps=1)` and compare it
  with the one in the lesson.
- Repeat the three-bit addition with 7 and 7. How many bits does the result need
  and in which register does it end up?
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/circuit-library).
