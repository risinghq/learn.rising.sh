# Modelo de error de lectura

Completa `modelo_lectura(p01, p10)`: devuelve un `NoiseModel` con un
`ReadoutError` en todos los qubits, donde `p01` es la probabilidad de leer 1
cuando el valor verdadero es 0 y `p10` la de leer 0 cuando es 1. Ojo: la matriz
de asignación tiene una fila por valor verdadero, y cada fila suma 1. Por
ejemplo, con `p01 = 0.05` y `p10 = 0.10`, un qubit en $|1\rangle$ se lee como
`0` el 10 % de las veces.
