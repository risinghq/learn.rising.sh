# Valor de Z desde los conteos

Escribe `z_desde_conteos(conteos, k)`: recibe el diccionario de `get_counts()` y
el índice de un qubit, y devuelve $\langle Z_k\rangle$ como un número entre -1
y 1. Cada disparo con el bit `0` en ese qubit aporta $+1$ y cada disparo con `1`
aporta $-1$; el resultado es el promedio sobre todos los disparos. Ojo: el qubit
0 es el carácter de la **derecha** de la cadena. Por ejemplo, con
`{"00": 3, "01": 1}` y `k = 0` devuelve 0.5.
