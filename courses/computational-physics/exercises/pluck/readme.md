# Pluck a string

In `pluck.py`, write `pluck(steps, courant, points=21)`. A string of `points`
positions has both ends fixed at 0. It starts as a triangle that rises from 0 at
the left end to 1 in the middle and falls back to 0, and it starts at rest.
Return the displacements after `steps` time steps. `courant` is `c * dt / dx`.

The file holds a working `wave_step(prev, cur, courant)` that advances the
string by one step from the last two states. It needs two states, so the first
step is special. For a string at rest, use half a step:

`first[i] = start[i] + courant**2 / 2 * (start[i+1] - 2 * start[i] + start[i-1])`

with the ends left at 0. `steps = 0` returns the triangle. `steps = 1` returns
`first`.
