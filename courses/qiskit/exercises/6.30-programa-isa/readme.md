# Programación de un circuito ISA

Escribe `programacion(isa, backend)`: devuelve
`(nombre, qubits, inicio, duración)` para cada instrucción, usando
`isa.op_start_times`; un `delay` usa `op.duration` y las demás operaciones usan
`backend.target`.
