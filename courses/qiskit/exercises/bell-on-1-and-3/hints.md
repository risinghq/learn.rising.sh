# Hints

1. A Bell state takes one `H` and one `cx`. Here they act on qubits 1 and 3.
2. `measure_active()` measures only the qubits you used: the circuit ends up
   with two classical bits.
3. Estimator does not accept measurements, and `QuantumCircuit` has a
   `remove_final_measurements` method that removes them. Decide whether to apply
   it to the original or to a copy.
