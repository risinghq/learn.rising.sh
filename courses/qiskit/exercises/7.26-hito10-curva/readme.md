# Hito 10: el error de la curva

Completa `evaluar(n, J, h, T, pasos)` y `elegir_pasos(n, J, h, T)`. `evaluar`
devuelve el mayor error `|exacta − Trotter|` entre todos los instantes y la
profundidad del circuito medido en `FakeFez`. `elegir_pasos` prueba pasos
crecientes desde 1 y devuelve el primero con error menor que `0.02` y
profundidad de como mucho `200`. La trampa: el error que cuenta es el peor de la
curva, no el del último instante.
