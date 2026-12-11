# Pistas

1. Cada semilla da un routing distinto: tienes que comparar los resultados, no
   solo transpilar.
2. Recorre `semillas` y guarda en `mejor` el circuito con menos `cx` visto hasta
   ahora.
3. Dentro del bucle, transpila, cuenta las `cx` con `count_ops()` y reemplaza
   `mejor` si aún está vacío o este circuito tiene menos.
