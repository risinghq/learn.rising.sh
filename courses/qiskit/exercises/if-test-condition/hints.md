# Hints

1. In Qiskit 2.0 the condition is a block, not an argument of the gate.
2. Use `with qc.if_test((cr, value)):` and write the gate inside it.
3. `11` in binary is 3: `with qc.if_test((cr, 3)): qc.x(0)`.
