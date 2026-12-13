# Hints

1. A Pauli label has one character per qubit: `Z` where it acts and `I` where it
   does not.
2. Qubit 0 is the last character of the label.
3. Join `"I" * (n - 1)` with `"Z"` and pass it to `SparsePauliOp`.
