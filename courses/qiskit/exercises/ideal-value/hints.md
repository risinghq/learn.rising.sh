# Hints

1. The transpiler may put qubit 0 of your circuit on a different qubit of the
   chip.
2. The observable must act on the qubits where the circuit ended up, not on the
   virtual ones.
3. The ISA circuit remembers that assignment in its `layout` attribute. Pass it
   to the observable's `apply_layout`.
