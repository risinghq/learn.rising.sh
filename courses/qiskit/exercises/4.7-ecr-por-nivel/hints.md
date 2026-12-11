# Pistas

1. Hay un pass manager por nivel: repite lo mismo cuatro veces cambiando solo el
   nivel.
2. Recorre `range(4)`; la `ecr` es la puerta de dos qubits de este chip, así que
   búscala por nombre en las cuentas del circuito transpilado.
3. `count_ops()` devuelve un diccionario nombre → cuenta; si la puerta no
   aparece, la cuenta es 0.
