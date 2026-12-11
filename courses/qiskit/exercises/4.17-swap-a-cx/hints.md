# Pistas

1. Un SWAP intercambia dos qubits, y lo mismo se logra con tres CNOT que
   alternan quién es el control.
2. El cambio va dentro del mini DAG `mini`, en lugar de la línea que añade
   `SwapGate()`.
3. Añade cada `CXGate()` con `apply_operation_back`, con los dos qubits de `reg`
   en el orden (control, objetivo).
