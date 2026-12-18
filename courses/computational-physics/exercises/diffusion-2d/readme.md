# Diffusion 2D

In `diffusion_2d.py`, write `diffusion_2d(u, r, steps)`.

`u` is a 2-D NumPy array on a periodic grid. `r` is `D * dt / dx**2`, and
`steps` is the number of time steps. Advance `u_t = D (u_xx + u_yy)` with the
explicit scheme and return the new array. Leave `u` unchanged.

Each step adds `r` times the sum of the four neighbours minus four times the
cell itself:

`new[i, j] = u[i, j] + r * (u[i-1, j] + u[i+1, j] + u[i, j-1] + u[i, j+1] - 4 * u[i, j])`

Indices wrap around the edges.
