# Pistas

1. Separa los enlaces vecinos de los campos locales y recórrelos con bucles.
2. Para términos dispersos indica las posiciones con una lista de índices y el
   número total de qubits.
3. La forma es `SparsePauliOp.from_sparse_list(terminos, num_qubits=n)`, con
   tuplas `("ZZ", [___, ___], J)` y `("X", [___], h)` en `terminos`.
