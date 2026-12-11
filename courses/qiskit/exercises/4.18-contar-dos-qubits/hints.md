# Pistas

1. Un pase de análisis lee el DAG y deja su resultado en el `property_set`; no
   lo modifica.
2. El DAG sabe filtrar sus operaciones por número de qubits.
3. `dag.two_qubit_ops()` devuelve las operaciones de dos qubits; el
   `property_set` se usa como un diccionario.
