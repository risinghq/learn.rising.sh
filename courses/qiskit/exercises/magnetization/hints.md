# Hints

1. It is a sum of single-qubit terms, one per spin, all with the same letter.
2. `from_sparse_list` takes triples: the Pauli string, the qubits it acts on and
   the coefficient. Here all the coefficients are equal.
3. A single loop over the spins fills the list.
