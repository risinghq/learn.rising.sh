# Sweeps needed

In `sweeps_needed.py`, write `sweeps_needed(grid, omega, tolerance)`. The file
already holds a working `sor_sweep(grid, omega)`, which changes the grid in
place and returns the largest change.

Sweep until a sweep changes no point by `tolerance` or more. Return how many
sweeps that took, counting the last one. The grid is left relaxed.
