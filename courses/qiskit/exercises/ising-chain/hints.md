# Hints

1. Create `QuantumCircuit(n)` and repeat the layer `steps` times.
2. The pairs are `range(1, n - 1, 2)` and `range(0, n - 1, 2)`.
3. Use `qc.rx(theta_x, qubit)`, `qc.rzz(theta_zz, qubit, qubit + 1)` and
   `qc.barrier()`.
