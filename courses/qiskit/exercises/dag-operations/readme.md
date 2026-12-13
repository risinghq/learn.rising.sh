# Add operations to the DAG

Complete `wrap(circuit)`. Convert the circuit to a DAG, add an `H` at the end on
qubit 0 and a Toffoli (`CCXGate`) at the start on qubits 0, 1 and 2, and convert
back to a circuit. Watch out: the qubits the DAG takes are its own objects
(`dag.qubits`), not those of a register you call `q`.
