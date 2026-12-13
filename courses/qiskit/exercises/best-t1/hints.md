# Hints

1. The valid indices go from 0 to `backend.num_qubits - 1`.
2. `max` can take a `key` function that reads a property of the qubit.
3. Use
   `max(range(backend.num_qubits), key=lambda q: backend.qubit_properties(q).t1)`.
