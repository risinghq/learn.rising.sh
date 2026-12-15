# Hints

1. It is the same leapfrog as in the first lesson, with two components for the
   position and two for the velocity.
2. Write a separate function that computes the acceleration at a position
   `(x, y)`, and call it once per step, after you move the position.
3. The force points to the origin and falls as $1 / r^2$, so each component is
   $- x / r^3$ or $- y / r^3$. Compute $r^3$ once from $x^2 + y^2$ without a
   square root and a cube.
