# Pistas

1. La repetición vive dentro de `trotter`; `paso` ya sabe construir una sola
   evolución.
2. Empieza un circuito de `n` qubits y compón el paso dentro de un bucle.
3. La forma es un `for` sobre `range(___)` con la línea `qc.compose(...)`
   dentro.
