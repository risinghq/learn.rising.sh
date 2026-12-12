# Hito 10: la curva exacta

Completa `curvas(n, J, h, T, pasos)`: devuelve `(exacta, trotter)`, dos listas
de ⟨M⟩ en `t = k·T/pasos` para `k = 0, …, pasos`. La curva de Trotter ya está;
falta la exacta, que evoluciona `|0…0⟩` con `exp(-i H t)`.
