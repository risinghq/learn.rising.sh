# Hints

1. It is the same leapfrog as in the first lesson, with two components for the
   position and two for the velocity.
2. Write a separate function that computes the acceleration at a position
   `(x, y)`, and call it once per step, after you move the position.
3. The acceleration is `-x / r3`, `-y / r3`, with `r3` equal to
   `(x * x + y * y) ** 1.5`.
