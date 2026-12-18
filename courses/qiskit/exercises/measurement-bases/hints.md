# Hints

1. `group_commuting(qubit_wise=True)` returns the groups as `SparsePauliOp`
   objects. Read each term's label with `paulis.to_labels()`.
2. Inside a qubit-wise group, two terms never put different letters on the same
   qubit. The letters merge with no conflict.
3. Without `qubit_wise=True`, terms such as $X X$ and $Y Y$ land in one group,
   and their letters on a qubit disagree.
