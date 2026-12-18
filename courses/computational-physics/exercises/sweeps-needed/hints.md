# Hints

1. Start a counter at 0 and loop forever.
2. In each pass, add 1 to the counter and call `sor_sweep(grid, omega)`.
3. Stop when the returned change is below `tolerance`.
4. Return the counter. The sweep that proved convergence counts.
