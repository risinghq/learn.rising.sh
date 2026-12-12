# Corte máximo con QUBO

Escribe `maximo_corte(aristas, n)`: construye el diccionario QUBO con
`2*x_i*x_j - x_i - x_j` por arista, busca la asignación binaria de menor energía
y devuelve `(qubo, asignacion, numero_de_aristas_cortadas)`.
