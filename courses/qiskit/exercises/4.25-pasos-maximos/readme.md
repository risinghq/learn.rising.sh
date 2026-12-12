# Pasos máximos de Trotter

Escribe `pasos_max(n, presupuesto)`: `n` es el número de espines y
`presupuesto`, la profundidad máxima permitida. `trotter(n, pasos)` ya está
escrita. Transpila para `FakeFez()` con el nivel 3 y `seed_transpiler=1` el
circuito de `pasos` desde 1 hasta 10, y devuelve el mayor número de pasos cuya
profundidad no supera el presupuesto, o 0 si ni siquiera cabe uno. Ojo: cuenta
la profundidad del circuito transpilado, no la del abstracto.
