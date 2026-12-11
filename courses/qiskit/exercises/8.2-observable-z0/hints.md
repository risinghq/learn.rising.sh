# Pistas

1. Una etiqueta de Pauli lleva un carácter por qubit: `Z` donde actúa y `I`
   donde no.
2. El qubit 0 es el último carácter de la etiqueta.
3. Une `"I" * (n - 1)` con `"Z"` y pásalo a `SparsePauliOp`.
