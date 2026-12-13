# Hints

1. A single `SparsePauliOp` with three terms is one observable: its shape is
   `()`.
2. You need three observables, with shape `(3, 1)`, so that broadcasting crosses
   them with the values of shape `(10,)`.
3. A list of one-element lists, one list for each Pauli.
