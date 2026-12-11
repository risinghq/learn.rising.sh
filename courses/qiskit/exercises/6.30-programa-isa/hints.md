# Pistas

1. Recorre `zip(isa.data, isa.op_start_times)` y obtiene el nombre de
   `inst.operation`.
2. Convierte los qubits de la instrucción a índices con
   `isa.find_bit(qubit).index`.
3. Para el target, divide la duración en segundos entre `backend.dt`.
