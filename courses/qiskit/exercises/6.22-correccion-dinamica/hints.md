# Pistas

1. La primera medición necesita un bit clásico y debe ocurrir antes del `if`.
2. Usa `qc.if_test((qc.clbits[0], 1))` para decidir sobre la medición.
3. Dentro del bloque añade `qc.x(0)` y después mide `qc.measure(0, 1)`.
