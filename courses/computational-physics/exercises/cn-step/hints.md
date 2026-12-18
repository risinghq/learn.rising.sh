# Hints

1. Build `H` as a dense matrix with `np.diag`.
2. Form the two matrices `1 + 0.5j*dt*H` and `1 - 0.5j*dt*H`.
3. Use `np.linalg.solve(left, right @ psi)`. Do not invert the matrix.
