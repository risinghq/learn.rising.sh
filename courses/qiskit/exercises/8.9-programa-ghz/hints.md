# Pistas

1. El programa es un texto: los nombres de los argumentos y las CNOT salen de un
   bucle sobre `range(n)`.
2. Usa un solo qubit como control de todas las CNOT, y une las piezas con
   `", ".join` y `" ".join`.
3. Define la puerta con `gate ghz q0, q1, ... { h q0; cx q0, q1; ... }` y úsala
   con `ghz q[0], q[1], ...;`.
