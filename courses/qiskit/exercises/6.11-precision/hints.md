# Pistas

1. Un error estándar menor pide una precisión objetivo menor: el Estimator
   ajusta los disparos para alcanzarla.
2. La precisión se fija en dos sitios: en las opciones y como argumento de
   `run`; el argumento de `run` manda sobre las opciones.
3. Baja el `precision=0.05` de la llamada a `run` a `precision=0.01`.
