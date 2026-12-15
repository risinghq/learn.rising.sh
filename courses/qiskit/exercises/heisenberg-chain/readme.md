# Heisenberg chain

Write `heisenberg(n)`, where `n` is the number of spins in the chain (at least
2). It returns the `n`-qubit `SparsePauliOp` $sum_i X_i X_(i + 1) + Y_i
Y_(i + 1) + Z_i Z_(i + 1)$, with coefficient 1 on every term. Careful: a chain
of `n` spins has `n - 1` pairs of neighbors, and the operator must have `n`
qubits.
