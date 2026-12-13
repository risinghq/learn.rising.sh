# Bell by modules

Write three functions. `bell()` returns the two-qubit Bell circuit, built with
`HGate` and `CXGate` from `qiskit.circuit.library` and `append`.
`probabilities(qc)` returns the probability dictionary of the state of `qc`,
with `Statevector`. `to_basis(qc)` returns `qc` transpiled to the gates `rz`,
`sx` and `cz`, with the qubits in a line (`CouplingMap.from_line`).
