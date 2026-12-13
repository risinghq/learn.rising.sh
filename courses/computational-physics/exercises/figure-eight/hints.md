# Hints

1. It is the Kepler lesson's leapfrog loop, with whole arrays in place of `x`,
   `y`, `vx` and `vy`.
2. Copy both arrays before the loop, compute the accelerations once, and inside
   the loop recompute them only after the positions move.
3. Each step is a half kick of the velocities, a drift of the positions with the
   new velocities, new accelerations, and a second half kick.
