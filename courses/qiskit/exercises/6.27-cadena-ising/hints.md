# Pistas

1. Crea `QuantumCircuit(n)` y repite la capa `pasos` veces.
2. Los pares son `range(1, n - 1, 2)` y `range(0, n - 1, 2)`.
3. Usa `qc.rx(theta_x, qubit)`, `qc.rzz(theta_zz, qubit, qubit + 1)` y
   `qc.barrier()`.
