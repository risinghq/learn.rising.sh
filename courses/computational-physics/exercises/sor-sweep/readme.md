# SOR sweep

In `sor_sweep.py`, write `sor_sweep(grid, omega)`. Sweep the interior row by
row, left to right. At each point find the residual: the average of the four
neighbours minus the point itself. Add `omega` times the residual to the point
at once, so later points use the new value.

Change the grid in place. Return the largest size of any change
`omega * residual` made during the sweep. With `omega = 1` the sweep is the
Gauss-Seidel method.
