# Trabajos tras alcanzar el límite

Escribe `tras_alcanzar(trabajos, es_limite)`: devuelve, en el mismo orden, un
diccionario `id`, `estado` y `prioridad` por trabajo. Un trabajo en ejecución
sigue `ejecutando` con prioridad `normal`. Los pendientes pasan a
`en espera de tiempo` con prioridad `normal` si hay límite, o a `en cola` con
prioridad `baja` si solo hay asignación. Nunca se cancela ninguno.
