# Hints

1. Depth counts layers, not gates: a gate waits until its qubits are free.
2. Walk the list and note which layer each gate falls in. Gates on different
   qubits share a layer.
3. Draw the circuit with `qc.draw()` and count the columns.
