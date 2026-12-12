# Hito 8: ahorra términos

Completa `ahorro(n, J, h, dt, pasos, limite)`: lleva todas las capas al
observable con `backpropagate`, pero con un `OperatorBudget` de como mucho
`limite` términos. Devuelve el circuito corto y el observable, que dan el mismo
⟨M⟩ que la cadena entera. La trampa: sin presupuesto el observable crece hasta
cientos de términos.
