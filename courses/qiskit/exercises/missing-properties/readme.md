# Missing properties

Write `missing_properties(target)`. It returns a sorted list of `(name, qubits)`
pairs, one for each instruction of the `Target` that has no error or no
duration. An instruction without `InstructionProperties` has neither.
