# Map the observable

Write `isa_observable(isa, observable)`. `isa` is a circuit transpiled for
`FakeBelemV2`, and `observable` is a `SparsePauliOp` written for the qubits of
the original circuit. Return the observable on the chip's qubits, so that each
Pauli lands on the physical qubit that holds its virtual qubit.
