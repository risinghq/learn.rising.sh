# Magnetization operator

Write `magnetization(n, axis="Z")`. `n` is the number of spins and `axis` is the
Pauli letter (`"X"`, `"Y"` or `"Z"`, and `"Z"` by default). It returns the
`n`-qubit `SparsePauliOp` $\frac1n\sum_i\sigma_i$. Careful: it is an average,
not a sum, so each term has coefficient $1/n$.
