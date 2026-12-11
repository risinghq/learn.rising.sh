# Pistas

1. Cada módulo hace una cosa: `circuit` construye, `quantum_info` calcula el
   estado, `transpiler` adapta el circuito.
2. `generate_preset_pass_manager` recibe `basis_gates` y `coupling_map`, y su
   método `run` transpila el circuito.
3. `Statevector(qc)` es el estado del circuito, y tiene un método que devuelve
   sus probabilidades como diccionario; `append` recibe la puerta y la lista de
   qubits.
