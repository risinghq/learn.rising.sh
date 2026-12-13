# Hints

1. Print the probabilities of `prepare(5, 4)` and look for the index with
   probability 1: it is not 5.
2. `format(k, '04b')` writes the most significant bit first, but qubit 0 is the
   least significant.
3. The loop walks the bits from left to right and numbers the qubits in that
   order. Walk them in reverse.
