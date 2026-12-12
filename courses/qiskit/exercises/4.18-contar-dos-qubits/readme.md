# Cuenta puertas de dos qubits

Escribe `ContarDosQubits`, un `AnalysisPass` cuyo método `run(self, dag)` cuenta
las puertas de exactamente dos qubits de `dag` y guarda el número en
`self.property_set["n2q"]`, sin tocar el DAG. Trampas: si no hay ninguna, guarda
0 (no dejes la clave sin escribir), y una Toffoli tiene tres qubits, así que no
cuenta.
