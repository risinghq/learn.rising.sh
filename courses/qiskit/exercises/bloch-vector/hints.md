# Hints

1. Remove every other qubit with `partial_trace`. It takes the state and the
   list of qubits to remove.
2. What remains is a one-qubit density matrix. Its `expectation_value` takes a
   one-letter `Pauli`.
3. With a single qubit there is nothing to remove, and the state is already the
   qubit.
