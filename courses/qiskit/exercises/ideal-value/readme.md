# Fix the ideal value

`ideal_value(isa, obs)` should return the exact expectation value of `obs` on
the ISA circuit, but it fails when the transpiler moves the qubits. Find the bug
and fix it.
