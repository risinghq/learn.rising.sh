# Hints

1. `circuit.find_bit(qubit).index` turns a qubit of an instruction into its
   physical index.
2. `target[name].get(qubits)` returns the `InstructionProperties`, or `None`.
3. Check that `name in target` before you read it: a `barrier` is not there.
