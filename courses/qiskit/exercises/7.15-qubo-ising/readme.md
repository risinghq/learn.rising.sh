# De QUBO a Ising

Escribe `qubo_a_ising(qubo, n)`: recibe claves de términos como `"()"`, `"(i,)"`
y `"(i, j)"`, y devuelve `(H, constante)` con `H` como `SparsePauliOp` de `n`
qubits. La sustitución es `x = (1 - Z) / 2`.
