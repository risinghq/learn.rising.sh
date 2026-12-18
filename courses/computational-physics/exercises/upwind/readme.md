# Upwind

In `upwind.py`, write `upwind(u, courant, steps)`.

`u` is a 1-D NumPy array on a periodic grid. `courant` is the signed Courant
number `c * dt / dx`, and `steps` is the number of time steps. Advance
`u_t + c u_x = 0` with the upwind scheme and return the new array. Leave `u`
unchanged.

Upwind takes the difference on the side the flow comes from. For a positive
`courant` the flow comes from the left:

`new[i] = u[i] - courant * (u[i] - u[i-1])`

For a negative `courant` it comes from the right, and the difference uses
`u[i+1]` instead. Indices wrap around the ends.
