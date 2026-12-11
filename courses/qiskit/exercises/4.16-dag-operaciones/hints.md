# Pistas

1. Un DAG permite añadir operaciones por los dos extremos sin recorrer el
   circuito.
2. Hay un método para añadir al final y otro para añadir al principio; los dos
   reciben la puerta y sus `qargs`.
3. Los qubits que pasas son objetos del DAG, como `dag.qubits[0]`, no números.
