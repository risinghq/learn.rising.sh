# Hints

1. Compute `x = (1 / kT_a - 1 / kT_b) * (energy_a - energy_b)`.
2. If `x >= 0`, return `True` at once. Then `exp(x)` is never needed.
3. Otherwise return `u < exp(x)`.
