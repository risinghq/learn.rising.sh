# Hints

1. A noise model starts empty, and then you register an error on a gate.
2. The depolarizing error needs to know that `cx` acts on two qubits.
3. The shape is
   `noise.add_all_qubit_quantum_error(depolarizing_error(___, ___), ["cx"])`.
