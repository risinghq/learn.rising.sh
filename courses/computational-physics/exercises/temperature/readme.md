# Temperature from velocities

In `temperature.py`, write `temperature(v)`. `v` is a NumPy array of shape
`(N, 3)`, the velocity of each atom. Use reduced units, where the mass and
Boltzmann's constant are 1. Each of the `3 * N` velocity components holds
`T / 2` of kinetic energy on average, so

`T = (sum of v**2) / (3 * N)`
