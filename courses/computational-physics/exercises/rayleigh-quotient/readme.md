# Rayleigh quotient

In `rayleigh_quotient.py`, write `rayleigh_quotient(psi, V, h)`. It returns the
energy expectation of a trial function on a grid, in units where `ħ = m = 1`:

`E = sum(psi * (H psi)) / sum(psi * psi)`, with `H = -1/2 d²/dx² + V`.

`psi` and `V` hold the values at the grid points, with spacing `h`. The wave
function is zero just outside the grid. Use the second difference

`(psi[i+1] - 2*psi[i] + psi[i-1]) / h**2`

for the kinetic term. `psi` need not be normalised. Return a float.
