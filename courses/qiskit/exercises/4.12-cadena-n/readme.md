# Cadena de n qubits

Escribe `cadena(n)`: devuelve un `Target` de `n` qubits con `rz`, `sx`, `x` y
`measure` en cada qubit, y `cz` **solo** entre vecinos (0–1, 1–2…). `n` es el
número de qubits y vale 3 o más. Trampa: una cadena de `n` qubits tiene `n - 1`
pares vecinos, no `n`, y la comprobación exige que un GHZ de `n` qubits se
transpile sin ningún SWAP.
