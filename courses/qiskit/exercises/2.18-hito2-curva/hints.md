# Pistas

1. La curva incluye el instante inicial, por eso tiene `K + 1` valores.
2. En cada instante construye el circuito de `k` pasos y calcula el valor
   esperado de la magnetización en su estado.
3. La forma es `float(Statevector(___).expectation_value(___).real)` dentro de
   un `for k in range(___)`.
