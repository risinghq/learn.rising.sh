# Check whether it is ISA

Write `is_isa(circuit, target)`. It returns `True` only if **every** instruction
of `circuit` is allowed by `target` on the qubits where it sits. `circuit` is a
`QuantumCircuit` whose qubits are already the physical ones, and `target` is the
backend's `Target`. Watch out: asking only about the gate name is not enough. A
`cz` can exist on the chip and still not exist between those two qubits, so you
must pass the qubits too.
