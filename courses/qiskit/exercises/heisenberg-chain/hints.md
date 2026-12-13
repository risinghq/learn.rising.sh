# Hints

1. Think of the pairs of neighbors: each one adds the same three terms, each on
   its two qubits.
2. `from_sparse_list` takes triples: the Pauli string, the qubits it acts on and
   the coefficient.
3. One loop over the pairs and another over the three strings fill the list.
