# Qiskit intro

Length: 64 seconds. The answer 10 and both gate counts come from real runs.
IBM's first chip is drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The first program (0:00)

Voice: You write your first quantum program on your laptop. It has two qubits,
and you flip the second one, so you expect to read zero one. The answer comes
back as one zero. Nothing is broken, and there's no error either. Qiskit writes
the first qubit on the right, the same way the ones go on the right in a normal
number. But if nobody told you that, you'd carry the wrong answer into
everything you build next.

- 1a: `first.py`, and its circuit with two qubits.
- 1b: the second qubit is flipped, both are measured, and you expect 01.
- 1c: it says 10, with no errors.
- 1d: 10 beside 42: the first qubit and the ones are both on the right.
- 1e: the mistake turns each later step red.

## 2. Where Qiskit comes from (0:24)

Voice: Qiskit comes from IBM. They put a small quantum computer on the internet
in twenty sixteen and let anybody use it, and Qiskit came out the year after, so
you could write those programs in Python.

- 2a: IBM's five qubits, and programs that arrive from everywhere.
- 2b: the same kind of program in Python.

## 3. The confusing part (0:35)

Voice: The other confusing part is that a circuit that works on your laptop
usually can't run on the real chip as it is. The chip only knows a few
operations, and only some of its qubits are connected, so your circuit has to be
rewritten to fit.

- 3a: a circuit with 3 gates.
- 3b: the four operations a chip has, and its qubits in a row.
- 3c: the same circuit rewritten for the chip, with 25 gates.

## 4. The course (0:48)

Voice: That's what this course is for. You build small circuits, some of them
start out broken, and a test on your own computer tells you when they're right.
Later on, you send one to a real quantum computer.

- 4a: four exercises.
- 4b: `rising test` passes on `bell-broken`.
- 4c: the code that picks a real quantum computer.

## 5. The end card (0:59)

Voice: It takes about forty hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
