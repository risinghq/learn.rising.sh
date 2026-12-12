# Más capas, más ruido

NEAT simula tu circuito, convertido a Clifford, sin ruido y con ruido, y la
diferencia absoluta media entre los dos es la cifra para comparar. Simula
`pubs_cliff` con el modelo de ruido del backend, con `seed_simulator=1`, y
guarda el resultado en `ruidoso`. Antes de mirar el resultado, apuesta en
`prediccion` si la diferencia a 3 capas será `"menor"`, `"parecida"` (a menos de
un punto porcentual) o `"mayor"` que a 1 capa.
