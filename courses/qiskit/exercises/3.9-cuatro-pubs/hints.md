# Pistas

1. Un PUB es una tupla: el circuito, los valores de los parámetros y los
   disparos.
2. Construye la lista de PUBs antes de llamar a `run` y llámalo una vez; cada
   resultado conserva el orden de su PUB.
3. Con `get_counts()` y `num_shots` de cada resultado calculas la fracción de
   unos; resta `p1_exacto` y toma el valor absoluto.
