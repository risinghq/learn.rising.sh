# Hints

1. Leapfrog alternates half a velocity step, a position step and another half
   velocity step.
2. The three lines go inside a loop that repeats `steps` times. The acceleration
   is `-x`, with the `x` of that moment.
3. Each half velocity step has the form `v -= 0.5 * dt * ...`. The position step
   is `x += dt * ...`.
