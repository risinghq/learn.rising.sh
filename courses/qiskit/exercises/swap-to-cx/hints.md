# Hints

1. A SWAP exchanges two qubits. Three CNOTs do the same if they alternate which
   qubit is the control.
2. The change goes inside the mini DAG `mini`, in place of the line that adds
   `SwapGate()`.
3. Add each `CXGate()` with `apply_operation_back`, with the two qubits of `reg`
   in the order (control, target).
