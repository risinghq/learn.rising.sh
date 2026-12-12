# Backends permitidos por la instancia

Escribe `backends_permitidos(backends)`: si la instancia tiene la lista
`["ANY"]`, permite todos los backends de `BACKENDS_DEL_PLAN`; en cualquier otro
caso, permite justo los que tiene la lista, incluida una lista vacía, que no
permite ninguno.
