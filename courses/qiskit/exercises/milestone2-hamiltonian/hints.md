# Hints

1. Separate the neighbor bonds from the local fields and walk through them with
   loops.
2. For sparse terms, give the positions as a list of indices and the total
   number of qubits.
3. `SparsePauliOp.from_sparse_list` takes tuples of a Pauli label, the qubits it
   acts on and its coefficient. A bond acts on two qubits, a field on one.
