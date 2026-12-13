# From QUBO to Ising

Write `qubo_to_ising(qubo, n)`. It receives term keys such as `"()"`, `"(i,)"`
and `"(i, j)"`. Return `(H, constant)`, with `H` a `SparsePauliOp` on `n`
qubits. The substitution is `x = (1 - Z) / 2`.
