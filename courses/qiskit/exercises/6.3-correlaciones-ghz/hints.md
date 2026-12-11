# Pistas

1. Un GHZ empieza con una H en el qubit 0 y cada CNOT extiende el
   entrelazamiento al qubit vecino.
2. Con `ghz.h(0)` y `ghz.cx(i, i + 1)` para `i` de 0 a `n - 2` obtienes el GHZ.
3. Arma cada etiqueta con una lista de `"I"` de longitud `n` y pon `"Z"` en las
   posiciones `n - 1` y `n - 1 - i`.
