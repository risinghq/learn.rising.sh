# Bell por modulos

Escribe tres funciones. `bell()` devuelve el circuito de Bell de dos qubits,
construido con `HGate` y `CXGate` de `qiskit.circuit.library` y `append`.
`probabilidades(qc)` devuelve el diccionario de probabilidades del estado de
`qc`, con `Statevector`. `a_base(qc)` devuelve `qc` transpilado a las puertas
`rz`, `sx` y `cz`, con los qubits en línea (`CouplingMap.from_line`).
