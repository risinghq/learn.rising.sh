# Pistas

1. La cadena es un camino: cada qubit se conecta con el siguiente y con nadie
   más.
2. `rz` ya está añadida en todos los qubits; `sx`, `x` y `measure` se añaden
   igual, y `cz` solo en los pares vecinos.
3. Las puertas de un qubit llevan un diccionario con claves `(q,)`; `cz` lleva
   uno con claves `(a, b)`. El valor de cada clave puede ser `None` o un
   `InstructionProperties`.
