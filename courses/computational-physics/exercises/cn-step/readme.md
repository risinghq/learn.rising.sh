# Crank–Nicolson step

In `cn_step.py`, write `cn_step(psi, V, h, dt)`. It advances a wave function one
time step with the Crank–Nicolson scheme, in units where `ħ = m = 1`.

The Hamiltonian on the grid is the tridiagonal matrix `H` with

- diagonal `1/h**2 + V[i]`
- both off-diagonals `-1/(2*h**2)`

The new state solves

`(1 + i*dt/2 * H) psi_new = (1 - i*dt/2 * H) psi`

`psi` is a complex array. Return the new complex array. The step keeps
`sum(abs(psi)**2)` unchanged.
