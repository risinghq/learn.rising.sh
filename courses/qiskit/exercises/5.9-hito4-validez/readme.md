# Hito 4: el tiempo de validez

Completa `tiempo_de_validez(n, J, h, dt, pasos, p, tol)`: calcula la curva
exacta y la ruidosa, y devuelve el primer `t = k·dt` en que se separan más que
`tol`, o `None` si nunca lo hacen. La trampa: compara con la evolución exacta,
no con la curva de Trotter sin ruido.
