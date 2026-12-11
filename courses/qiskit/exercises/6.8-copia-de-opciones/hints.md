# Pistas

1. `Estimator` copia el diccionario de opciones al crearse: el diccionario
   `opts` ya no está conectado con `est`.
2. El cambio tiene que hacerse sobre las opciones del propio `est`.
3. Asigna `est.options.default_shots = 5000`.
