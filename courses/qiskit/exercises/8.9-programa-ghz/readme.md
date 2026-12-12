# Programa QASM de GHZ

Escribe `programa_ghz(n)`: devuelve un programa OpenQASM 2.0 con un registro `q`
de `n` qubits y una puerta `ghz` con `n` argumentos, definida con una Hadamard y
`n - 1` CNOT, que se usa sobre todo el registro. Se espera el estado
$(|0\ldots0\rangle+|1\ldots1\rangle)/\sqrt2$ y la puerta como una sola
instrucción.
