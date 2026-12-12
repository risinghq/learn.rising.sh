# Probabilidad de medir 1

Escribe `probabilidad_uno(angulos, disparos)`: `angulos` es un arreglo de NumPy
de cualquier forma y `disparos` es un entero. Devuelve un arreglo con la forma
de `angulos` con la probabilidad de medir 1 tras $R_y(\theta)$ en un qubit,
usando **un solo PUB** de `StatevectorSampler` y sin `get_counts`: con
`expectation_values("Z")` del `BitArray` y $P(1)=(1-\langle Z\rangle)/2$. Ojo:
los valores de un parámetro necesitan un último eje de tamaño 1, así que
`angulos` de forma `(2, 3)` se entrega como `(2, 3, 1)`.
