# Curva de la magnetización

Escribe `curva_trotter(n, J, h, dt, K)`: `n` espines, acoplamiento `J`, campo
`h`, paso de tiempo `dt` y `K` pasos. Devuelve una lista de `K + 1` números: el
valor esperado de `magnetizacion(n)` en los tiempos $k\,dt$, para $k = 0, \dots,
K$, con la cadena empezando en $|0\dots0\rangle$. `trotter(n, J, h, dt, pasos)`
y `magnetizacion(n)` ya están escritas. Ojo: el punto $k = 0$ también cuenta, y
`expectation_value` devuelve un número complejo.
