# Pistas

1. Un Bell se prepara con una `H` y una `cx`; aquí actúan sobre los qubits 1
   y 3.
2. `measure_active()` mide solo los qubits que usaste: el circuito queda con dos
   bits clásicos.
3. Estimator no admite mediciones, y `QuantumCircuit` tiene un método
   `remove_final_measurements` que las quita; elige si lo aplicas al original o
   a una copia.
