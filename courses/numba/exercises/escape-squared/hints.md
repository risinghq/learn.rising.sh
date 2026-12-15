# Hints

1. `abs(z)` of a complex number takes a square root, and the loop runs it at
   every step.
2. $| z | > 2$ and $| z |^2 > 4$ are the same test for every $z$, and $| z |^2$
   needs no root.
3. Write $| z |^2$ as `z.real * z.real + z.imag * z.imag` and compare it with
   `4.0`.
