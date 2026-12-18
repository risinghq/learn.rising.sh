# Commutator

Write `commutator(a, b)`, which returns the commutator $[A, B] = A B - B A$ of
two `SparsePauliOp` objects on the same qubits. Return it simplified: equal
strings merged and zero terms removed, so that a commutator that vanishes is a
single identity term with coefficient 0.
