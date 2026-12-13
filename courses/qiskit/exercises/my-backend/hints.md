# Hints

1. A `Target` only knows the connections you declare. The chain 0-1-2 has two
   links.
2. You add the `CZGate()` gate with a dictionary whose keys are the tuples of
   qubits where it exists.
3. Each key is a pair `(a, b)` and its value is an `InstructionProperties`.
