# One step of heat

In `heat_step.py`, write `heat_step(u, k)`. `u` is a 2D grid of temperatures and
`k` a small positive number. Return a new grid of the same shape, one time step
later.

Each interior point becomes

$$
u_(i j) + k (u_(i+1, j) + u_(i-1, j) + u_(i, j+1) + u_(i, j-1) - 4 u_(i j))
$$

where every $u$ on the right is a value from the old grid. The first and last
rows and columns keep their values. Leave `u` itself unchanged.

Keep `@njit` and write it as a loop: the grade asks for 1.5 times the speed of
the same loop with the row index inside.
