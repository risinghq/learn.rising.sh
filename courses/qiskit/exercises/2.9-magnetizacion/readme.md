# Operador de magnetización

Escribe `magnetizacion(n, eje=\"Z\")`: `n` es el número de espines y `eje` la
letra del Pauli (`\"X\"`, `\"Y\"` o `\"Z\"`, y `\"Z\"` si no se indica).
Devuelve el `SparsePauliOp` de `n` qubits $\frac1n\sum_i\sigma_i$. Ojo: es un
promedio, no una suma, así que cada término lleva el coeficiente $1/n$.
