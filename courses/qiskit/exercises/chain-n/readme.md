# Chain of n qubits

Write `chain(n)`. It returns a `Target` of `n` qubits with `rz`, `sx`, `x` and
`measure` on every qubit, and `cz` **only** between neighbors (0-1, 1-2...). `n`
is the number of qubits and is 3 or more. Watch out: a chain of `n` qubits has
`n - 1` neighbor pairs, not `n`. The check requires that an `n`-qubit GHZ
transpiles without any SWAP.
