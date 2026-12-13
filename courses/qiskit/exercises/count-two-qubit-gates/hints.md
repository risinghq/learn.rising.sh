# Hints

1. An analysis pass reads the DAG and leaves its result in the `property_set`.
   It does not modify the DAG.
2. The DAG can filter its operations by number of qubits.
3. `dag.two_qubit_ops()` returns the two-qubit operations. The `property_set`
   works like a dictionary.
