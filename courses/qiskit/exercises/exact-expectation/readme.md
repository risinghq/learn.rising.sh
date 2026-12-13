# Exact expectation value

Write `exact_expectation(qc, obs)`: `qc` is a circuit with no measurements and
`obs` is a `SparsePauliOp`. Return the exact expectation value of `obs` in the
state of `qc`, as a real number, using only `quantum_info`.
