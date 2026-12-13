# IBM Quantum Composer

IBM Quantum Composer is a graphical tool: you drag gates onto the qubit wires
and build circuits without writing code. While you build, you see how the state
changes, you can run on real hardware and it generates the equivalent OpenQASM
or Qiskit code.

This page asks for no account: you will read all of it without logging in to IBM
Quantum. You do need `rising` with its `web` extra, which brings Qiskit.

## The interface

The interface has six parts:

| Part               | What it is for                                    |
| ------------------ | ------------------------------------------------- |
| Operations catalog | the gates, by color; right click → Info           |
| Code editor        | OpenQASM (editable) and Qiskit (read only)        |
| Graphical editor   | drag gates onto the wires                         |
| Toolbar            | undo, alignment and the **inspect** mode          |
| Phase disks        | local state of each qubit at the end of its wire  |
| Visualizations     | a statevector simulator; they ignore measurements |

## Build and edit

Without logging in, the visualizations work with up to four qubits; for more, or
to run on hardware, you must log in.

- There are three alignments: free, left and by layers, which marks the order of
  execution with columns.
- You can select several operations and **group** them into an operation of your
  own, which appears as a single box. You can also ungroup it or expand its
  definition without ungrouping.
- From the Edit menu you manage the registers.
- Dragging the `if` operation onto a gate gives it a classical condition, and
  the control modifier turns it into a controlled gate.

To keep your work, download the file: File → Save file (`.qasm`), and later
Upload `.qasm` file to recover it.

## Build with OpenQASM

In the code editor you write the circuit in OpenQASM 2.0. The file starts with
the version, includes the standard gate library and declares quantum and
classical registers. With the word `gate` you define gates of your own: a name
and the qubits it acts on, and then it is used like any other:

```text
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
gate bell a, b { h a; cx a, b; }
bell q[0], q[1];
measure q -> c;
```

Imported into Qiskit, the `bell` gate stays as a single instruction of the
circuit:

```python
import qiskit.qasm2

program = """OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
gate bell a, b { h a; cx a, b; }
bell q[0], q[1];
measure q -> c;
"""
circuit = qiskit.qasm2.loads(program)
print(len(circuit.data), dict(circuit.count_ops()))
```

```text
3 {'measure': 2, 'bell': 1}
```

There are three instructions: one `bell` and two `measure`, one per bit.

## Inspect and run

Inspect mode simulates the circuit layer by layer, so you can see how the state
evolves. While it is active you cannot add operations. The randomness of the
visualizations comes from a seed, which you can see and change in the Edit menu.

To run on hardware: Run circuit, choose a processor and an instance, which
depends on your plan, and the number of shots. If you do not choose, it is sent
to the least busy processor. The results appear in the Workloads table of IBM
Quantum Platform, with the original and the transpiled circuit, the histogram
and the code.

## The phase disk

The visualizations need a little theory. The state of a qubit can be written
with two numbers: the probability $p$ of finding it in 1 and a phase $\varphi$:

$$|\psi\rangle=\sqrt{1-p}\,|0\rangle+e^{i\varphi}\sqrt{p}\,|1\rangle$$

The phase disk draws $p$ as the blue fill of the disk and the phase as a line
from the center to the edge. For several qubits, the black ring shows the
reduced purity: it is 1 if the qubit is not entangled with the others and drops
to 1/2 if it is maximally entangled. The disk holds all the information of the
Bloch sphere, and can be converted to its coordinates:

$$x=2\sqrt{p(1-p)}\cos\varphi\qquad y=2\sqrt{p(1-p)}\sin\varphi\qquad z=1-2p$$

### Before you see the views, bet

A two-qubit circuit has a Hadamard on each qubit and a CZ gate. The two
Hadamards leave the four states with the same probability. What will the CZ do
to those probabilities?

<details>
<summary>Result</summary>

Nothing: the four stay at 1/4. The CZ changes the phase of $|11\rangle$, not its
probability.

</details>

## Probabilities, statevector and Q-sphere

Three views show the state of all the qubits together:

| View          | Shows                               | Limit    |
| ------------- | ----------------------------------- | -------- |
| Probabilities | $p_k$ of each state, without phases | 8 qubits |
| Statevector   | modulus and phase of each amplitude | 6 qubits |
| Q-sphere      | nodes: size = $p_k$, color = phase  | 5 qubits |

In the H, H, CZ circuit the state is
$\tfrac12\big(|00\rangle+|01\rangle+|10\rangle-|11\rangle\big)$. The
probabilities view shows one quarter for each state: the CZ did not change any
probability. The statevector view shows the four amplitudes at 1/2, but the one
of $|11\rangle$ with phase $\pi$: a minus sign, which shows only in the color.
And the Q-sphere puts each state on a sphere: $|00\rangle$ at the north pole,
$|11\rangle$ at the south and the others on parallels according to how many ones
they have.

**Think.** In the statevector view, what relative phase does the amplitude of
$|11\rangle$ have?

<details>
<summary>Answer</summary>

$\pi$: $-1=e^{i\pi}$. Its bar has the same height as the others, but a different
color.

</details>

## Glossary of operations

Composer groups its operations into families:

| Family      | Operations                                                                          |
| ----------- | ----------------------------------------------------------------------------------- |
| Classical   | X (NOT), CX, CCX (Toffoli), SWAP, I                                                 |
| Phase       | Z, S, T, S†, T†, $P(\theta)$, $R_Z(\theta)$; $P(\pi)=Z$, $P(\pi/2)=S$, $P(\pi/4)=T$ |
| Hadamard    | H: $\vert 0\rangle\to\vert +\rangle$, $\vert 1\rangle\to\vert -\rangle$             |
| Quantum     | √X, √X†, Y, RX, RY, RXX, RZZ, $U(\theta,\varphi,\lambda)$, RCCX, RC3X               |
| Non-unitary | reset, measure (not reversible)                                                     |
| Modifiers   | control, barrier                                                                    |

$P(\theta)=\begin{pmatrix}1&0\\0&e^{i\theta}\end{pmatrix}$. The simplified
Toffolis RCCX and RC3X are equal to Toffoli up to relative phases.

**Think.** Which angle makes $P(\theta)$ the T gate?

<details>
<summary>Answer</summary>

$\pi/4$. And $S=P(\pi/2)=T^2$, $Z=P(\pi)=S^2$. The T gate is sometimes called
the "$\pi/8$ gate" because, up to a global phase, it is $R_Z(\pi/4)$; as a phase
gate it is $P(\pi/4)$.

</details>

## Your turn

Composer runs on the web, so here you write the same OpenQASM as text. The first
exercise defines a `bell` gate of your own. The second swaps a `cz` for a
controlled phase `cu1`: the probabilities do not move, but the amplitude does.
The third writes a GHZ gate for any number of qubits.

```exercise
bell-program
phase-program
ghz-program
```

## To think about

- The probabilities view shows no phases. In what situation would looking only
  at that view mislead you? Explain it with an example.
- When would you prefer to build a circuit by dragging gates and when by writing
  it in code? Think of an example of each case.

## Summary

- Composer builds circuits by dragging gates or by writing OpenQASM 2.0.
- Inspect mode shows the evolution layer by layer.
- Run circuit sends the job to a QPU and the results appear in Workloads.
- Phase disk, probabilities, statevector and Q-sphere show the state from
  different angles.

To go further on your own:

- Open [Composer](https://quantum.cloud.ibm.com/composer), build the Bell state
  and compare its Q-sphere with that of the H, H, CZ circuit.
- Write in the OpenQASM editor a gate of your own `ghz a, b, c` and use it in a
  three-qubit circuit.
- Original guide:
  [composer](https://quantum.cloud.ibm.com/docs/en/guides/composer).
