# Hamiltonian matrix

In `hamiltonian_matrix.py`, write `hamiltonian_matrix(V, h)`. It builds the
matrix of `H = -1/2 d²/dx² + V(x)` on a grid with spacing `h`, in units where
`ħ = m = 1`. The wave function is zero just outside the grid.

`V` is the list of potential values at the grid points. The second difference
gives a tridiagonal matrix:

- diagonal: `1/h**2 + V[i]`
- the two neighbouring diagonals: `-1/(2*h**2)`

Return a square numpy array with one row per grid point.
