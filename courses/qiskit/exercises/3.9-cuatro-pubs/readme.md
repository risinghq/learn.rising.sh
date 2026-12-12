# Error según los disparos

Escribe `errores_por_disparos(sampler, disparos)`: `sampler` es una primitiva
Sampler y `disparos` una lista de cantidades de disparos. Estima $P(1)$ del
circuito `qubit` con **una sola llamada a `run`**, con un PUB `(qubit, None, n)`
por cada cantidad `n` de `disparos`. Devuelve la lista con la diferencia
absoluta entre cada $P(1)$ estimada y `p1_exacto`, en el mismo orden. Ojo: en un
PUB, los disparos son el tercer elemento de la tupla.
