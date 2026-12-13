# Hints

1. Two arguments of `n_local` control the cost: one sets how many times the
   block repeats and the other sets which pairs of qubits are connected.
2. The parameters depend only on the repetitions (there is one more layer of
   rotations than repetitions). The two-qubit gates depend on the repetitions
   and on the connected pairs.
3. Count how many pairs of neighbors a line of 4 qubits has.
