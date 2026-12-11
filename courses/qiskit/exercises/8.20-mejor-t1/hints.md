# Pistas

1. Los índices válidos van de 0 a `backend.num_qubits - 1`.
2. `max` puede recibir una función `key` que lea una propiedad del qubit.
3. Usa
   `max(range(backend.num_qubits), key=lambda q: backend.qubit_properties(q).t1)`.
