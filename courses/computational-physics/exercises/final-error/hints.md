# Hints

1. The exact answer at `t = 1` is `math.cos(1)`. The error is the absolute
   difference.
2. Euler updates both values from the old ones: `x, v = x + dt * v, v - dt * x`.
3. Leapfrog is half a velocity step, a position step and another half velocity
   step, as in the last lesson.
