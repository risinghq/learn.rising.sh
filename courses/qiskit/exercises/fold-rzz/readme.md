# Fold an `rzz` angle

Write `fold_rzz(theta)`. It receives any angle and returns a circuit of two
qubits that does the same as `rzz(theta)`, up to a global phase. The circuit has
at most one `rzz`, with its angle in `[0, π/2]`. Every other gate acts on one
qubit.
