# Hints

1. The CNOT ladder has depth six because each `cx` waits for the one before it.
2. A qubit that is already entangled with qubit 0 can also act as a control.
   Look for CNOTs that can go in the same layer.
3. Each layer of CNOTs can double the number of entangled qubits.
