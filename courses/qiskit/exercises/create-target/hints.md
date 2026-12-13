# Hints

1. The Target says which instructions exist and on which qubits.
2. A two-qubit instruction is added with a dictionary whose keys are the pairs.
3. Each value of that dictionary is an `InstructionProperties` that holds the
   error. A dictionary comprehension over `pairs` builds it.
