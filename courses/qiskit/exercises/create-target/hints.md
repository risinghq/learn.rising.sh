# Hints

1. The Target says which instructions exist and on which qubits.
2. A two-qubit instruction is added with a dictionary whose keys are the pairs.
3. `target.add_instruction(CZGate(), {pair: InstructionProperties(error=1e-2) for pair in pairs})`.
