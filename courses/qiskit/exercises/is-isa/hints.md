# Hints

1. The Target knows more than gates. It knows on which qubits each gate can be
   applied.
2. Walk `circuit.data`. Each instruction carries its operation and its qubits,
   and the index of a qubit comes from `circuit.find_bit`.
3. `target.instruction_supported` takes the operation name and the tuple of its
   qubit indices.
