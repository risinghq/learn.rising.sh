# Hints

1. Loop over the interior rows and columns, as in the Jacobi sweep, but write
   into `grid` itself.
2. `residual = (up + down + left + right) / 4 - grid[i][j]`.
3. `grid[i][j] += omega * residual`.
4. Track `max(change, abs(omega * residual))` and return it after the loops.
