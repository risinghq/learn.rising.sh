# Pistas

1. La `cz` es la fase controlada de media vuelta, $\pi$. Hace falta una que
   acepte cualquier ángulo.
2. En OpenQASM 2, la fase controlada se llama `cu1` y lleva el ángulo entre
   paréntesis.
3. Como el programa es un texto, el ángulo entra con una f-string:
   `cu1({angulo!r}) q[0], q[1];`.
