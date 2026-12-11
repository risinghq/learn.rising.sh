# Pistas

1. Un `Target` solo conoce las conexiones que le declares: la cadena 0-1-2 tiene
   dos enlaces.
2. La puerta `CZGate()` se añade con un diccionario cuyas claves son las tuplas
   de qubits donde existe.
3. Cada clave es un par `(a, b)` y su valor, un `InstructionProperties`.
