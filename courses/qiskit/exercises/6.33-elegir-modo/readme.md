# Elige el modo de ejecución

Escribe
`elegir_modo(n_trabajos, entradas_listas, iterativo, minutos_qpu, plan)`:
devuelve `(modo, juntar)`. Usa `job` para un trabajo, `session` para cargas
iterativas o entradas tardías salvo en `open`, y `batch` en los demás casos;
`juntar` vale `True` con varios trabajos de menos de un minuto cada uno.
