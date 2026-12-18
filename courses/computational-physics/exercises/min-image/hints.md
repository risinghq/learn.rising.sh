# Hints

1. Count how many whole boxes fit into `dx`: `round(dx / L)`.
2. Subtract that many boxes: `dx - L * round(dx / L)`.
3. Use `numpy.round` so one function works for floats and arrays.
