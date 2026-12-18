# Hints

1. It is a system of linear equations: one row for each measured Pauli, one
   column for each term.
2. The entry is 1 when the two Paulis anticommute and 0 when they commute.
   `Pauli(a).anticommutes(Pauli(b))` tells you which.
3. The right-hand side is `-np.log(f) / 2`. `np.linalg.lstsq(matrix, side)[0]`
   solves it even when there are more Paulis than terms.
