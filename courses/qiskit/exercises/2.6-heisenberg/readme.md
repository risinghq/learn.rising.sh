# Cadena de Heisenberg

Escribe `heisenberg(n)`, con `n` el número de espines de la cadena (al menos 2):
devuelve el `SparsePauliOp` de `n` qubits $\sum_i
X_iX_{i+1}+Y_iY_{i+1}+Z_iZ_{i+1}$, con coeficiente 1 en cada término. Ojo: una
cadena de `n` espines tiene `n - 1` pares de vecinos, y el operador debe tener
`n` qubits.
