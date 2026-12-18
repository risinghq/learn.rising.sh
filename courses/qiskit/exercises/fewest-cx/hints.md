# Hints

1. `bm` only accepts Cliffords of up to 3 qubits, so add it to the candidates
   only when `clifford.num_qubits <= 3`.
2. The raw output holds blocks such as `S1`, `CX_dg` and `CZ` that hide CNOTs.
   Count after
   `transpile(circuit, basis_gates=["cx", "u"], optimization_level=0)`.
3. `min(candidates, key=...)` returns the candidate with the smallest key.
