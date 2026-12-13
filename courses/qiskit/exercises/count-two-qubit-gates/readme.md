# Count two-qubit gates

Write `CountTwoQubitGates`, an `AnalysisPass` whose `run(self, dag)` method
counts the gates on exactly two qubits of `dag` and stores the number in
`self.property_set["n2q"]`, without touching the DAG. Watch out: if there are
none, store 0 (do not leave the key unwritten). A Toffoli has three qubits, so
it does not count.
