# Hints

1. Think of a circuit: what is applied first ends up on the right of the
   product.
2. Print `result.data` and compare it with `Operator(Pauli("XZ")).data` and with
   `Operator(Pauli("ZX")).data`.
3. Write by hand the matrix product that means "first `A`, then `B`", and find
   which of the two printed matrices matches.
