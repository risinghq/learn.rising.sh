# Burgers flux

In `burgers_flux.py`, write `burgers_flux(u, r, steps)`.

`u` is a 1-D NumPy array of non-negative values on a periodic grid. `r` is
`dt / dx`, and `steps` is the number of time steps. Advance Burgers' equation
`u_t + (u^2 / 2)_x = 0` and return the new array. Leave `u` unchanged.

Write it in flux form. Compute the flux `f = u^2 / 2` once per step. Because `u`
is never negative, the flow comes from the left, so the update is

`new[i] = u[i] - r * (f[i] - f[i-1])`

Indices wrap around the ends. In this form the sum of `u` does not change.
