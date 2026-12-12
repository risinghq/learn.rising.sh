# Hito 6: mitiga con ZNE

Completa `plegar(qc, k)` y `extrapolar(factores, valores)`:
`zne(n, J, h, dt, pasos, p)` mide ⟨M⟩ con ruido despolarizante en los factores
1, 3 y 5 y devuelve `(crudo, mitigado)`. `plegar` añade `k` veces `U† U` tras
`U`; `extrapolar` ajusta una recta a `ln(valores)` y devuelve `e` elevado a la
ordenada en el origen. La trampa: sin una barrera antes de cada mitad, el
transpilador cancela `U† U` y los tres factores miden lo mismo.
