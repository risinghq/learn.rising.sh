# Hints

1. Compare the update with Euler's formula: both new values come from the two
   old ones.
2. After `x += dt * v`, `x` is no longer the starting value. Which `x` does the
   next line use?
3. Explicit Euler computes `v` from the `x` at the start of the step. Save it
   before you move it, or update both at once with a tuple assignment.
