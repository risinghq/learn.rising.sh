# Hints

1. The ISA circuit has 5 qubits, and the observable has as many as the original
   circuit. Padding it with `I` gets the size right and the qubits wrong.
2. The transpiler records where each virtual qubit went in `isa.layout`.
3. `SparsePauliOp.apply_layout(isa.layout)` moves each Pauli to its physical
   qubit and pads the rest with `I`.
