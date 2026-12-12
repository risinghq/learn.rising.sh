# Comprueba si es ISA

Escribe `es_isa(circuito, target)`: devuelve `True` solo si **cada** instrucción
de `circuito` está permitida por `target` en los qubits donde está. `circuito`
es un `QuantumCircuit` cuyos qubits ya son los físicos y `target` es el `Target`
del backend. Trampa: preguntar solo por el nombre de la puerta no basta, porque
una `cz` puede existir en el chip y no entre esos dos qubits; hay que pasar
también los qubits.
