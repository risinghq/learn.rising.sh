# Pistas

1. Primero decide el modo del plan: un trabajo siempre es `job`.
2. El plan `open` no admite sesiones; los otros planes usan `session` si la
   carga es iterativa o incompleta.
3. La condición para juntar es `n_trabajos > 1 and minutos_qpu < 1`.
