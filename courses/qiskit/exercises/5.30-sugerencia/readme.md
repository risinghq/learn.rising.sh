# Qué técnicas sugerir

Escribe `sugerencia(dif)`: recibe la diferencia media en porcentaje y devuelve
la lista de técnicas que sugiere la guía. Con una diferencia mayor que 90
ninguna mitigación ayuda probablemente: `[]`. Con una menor que 90, PEA
probablemente mejora: `["PEA"]`. Con una menor que 80, además, ZNE con plegado
de puertas: `["PEA", "ZNE"]`. Los límites no cuentan: con 90 devuelve `[]` y con
80, `["PEA"]`.
