# Prepara el índice k

Escribe `preparar(k, n)`: devuelve un circuito de `n` qubits, sin mediciones,
cuyo vector de estado tiene toda la amplitud en el índice `k` (`k` es el índice
de la base, de 0 a $2^n-1$). Ojo: el qubit 0 es el bit menos significativo de
`k`, no el primero que escribes. Por ejemplo, `preparar(5, 4)` deja la amplitud
en el índice 5, que es $0101_2$.
