# Añade operaciones al DAG

Completa `envolver(circuito)`: convierte el circuito en DAG, añade una `H` al
final sobre el qubit 0 y una Toffoli (`CCXGate`) al principio sobre los qubits
0, 1 y 2, y vuelve al circuito. Trampa: los qubits que recibe el DAG son sus
propios objetos (`dag.qubits`), no los de un registro que tú llames `q`.
