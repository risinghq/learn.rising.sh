# Hints

1. A DAG lets you add operations at both ends without walking through the
   circuit.
2. There is a method to add at the end and another to add at the start. Both
   take the gate and its `qargs`.
3. The qubits you pass are DAG objects, like `dag.qubits[0]`, not numbers.
