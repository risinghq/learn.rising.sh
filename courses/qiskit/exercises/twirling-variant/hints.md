# Hints

1. The Pauli after depends on the one before: it is the result of pushing
   `before` through the CNOT.
2. Compute it on the line marked TODO, from `before`, before building the
   circuit.
3. `after = before.___(...)`: look in `Pauli` for the method that applies a
   gate.
