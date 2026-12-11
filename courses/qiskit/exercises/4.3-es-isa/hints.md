# Pistas

1. El Target no solo conoce puertas: conoce en qué qubits puede aplicarse cada
   una.
2. Recorre `circuito.data`; cada instrucción trae su operación y sus qubits, y
   el índice de un qubit sale de `circuito.find_bit`.
3. `target.instruction_supported` recibe el nombre de la operación y la tupla de
   índices de sus qubits.
