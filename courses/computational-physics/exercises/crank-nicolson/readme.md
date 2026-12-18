# Crank-Nicolson step

In `crank_nicolson.py`, write `crank_nicolson_step(temps, eta)`. The method
averages the second difference at the old and the new time, so every new value
depends on its new neighbours. For each interior point:

`-eta/2 * new[i-1] + (1 + eta) * new[i] - eta/2 * new[i+1]`
`    = (1 - eta) * temps[i] + eta/2 * (temps[i+1] + temps[i-1])`

The two end values stay fixed. Build this as a matrix equation with numpy, one
row per point, and solve it with `np.linalg.solve`. Return a list of plain
floats.
