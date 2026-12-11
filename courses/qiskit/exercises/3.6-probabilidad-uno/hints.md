# Pistas

1. Un solo PUB barre todos los ángulos a la vez: el circuito, los valores del
   parámetro y los disparos.
2. `datos.meas` es un `BitArray` con la forma de los ángulos y tiene el método
   `expectation_values`.
3. Añade el eje del parámetro con `[..., None]` y devuelve `(1 - ...) / 2`.
