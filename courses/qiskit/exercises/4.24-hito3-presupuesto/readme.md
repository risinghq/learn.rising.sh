# Hito 3: el presupuesto de profundidad

Completa `pasos_max(n, J, h, dt, presupuesto)`: devuelve el mayor número de
pasos, de 1 a 10, cuya cadena transpilada para `FakeFez` (nivel 3,
`seed_transpiler=1`) no supera `presupuesto` de profundidad, o `0` si no cabe
ninguno. La trampa: la profundidad que cuenta es la del circuito transpilado, no
la de la cadena lógica.
