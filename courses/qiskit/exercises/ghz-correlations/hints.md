# Hints

1. A GHZ state starts with an H on qubit 0, and each CNOT extends the
   entanglement to the neighbouring qubit.
2. The CNOTs form a chain: one per pair of neighbours, `n - 1` in total.
3. Qiskit labels read from the highest qubit on the left. Build each label from
   `n` `"I"` letters and place the two `"Z"` letters at the positions of qubit 0
   and qubit `i`.
