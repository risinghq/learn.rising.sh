# Pauli through gates

Write `pauli_through_gates(label, gates)`. It takes a Pauli string in Qiskit
order, with qubit 0 on the right and an optional sign (`"XZ"`, `"+IY"`,
`"-ZZX"`), and a list of gates such as `[("h", [0]), ("cx", [0, 1])]`. Each gate
is `h`, `s` or `cx`. It returns the string $U P U^dagger$ after the gates,
always with its sign: `pauli_through_gates("X", [("h", [0])])` returns `"+Z"`.

Store the string as an X bit and a Z bit per qubit, with $Y$ as both, and a sign
bit, as the stabilizer simulator does. The tests compare with Qiskit's
`Pauli.evolve`.
