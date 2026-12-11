# Pistas

1. Un bit invertido se corrige invirtiéndolo otra vez: el XOR con la marca de
   inversión.
2. Las marcas están en `item["measurement_flips.meas"]` y tienen la forma de
   `item["meas"]`.
3. Devuelve `item["meas"] ^ item["measurement_flips.meas"]`.
