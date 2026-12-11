# Pistas

1. En Qiskit 2.0 la condición es un bloque, no un argumento de la puerta.
2. Usa `with qc.if_test((cr, valor)):` y escribe la puerta dentro.
3. `11` en binario es 3: `with qc.if_test((cr, 3)): qc.x(0)`.
