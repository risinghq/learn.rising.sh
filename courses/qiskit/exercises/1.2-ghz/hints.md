# Pistas

1. Un GHZ pone un qubit en superposición y propaga esa correlación al resto, de
   uno en uno.
2. Después de la superposición, un bucle recorre los pares de qubits vecinos:
   una cadena de `n` qubits tiene `n - 1` pares.
3. En cada vuelta va una sola puerta de dos qubits, y sus dos argumentos se
   calculan con el contador del bucle.
