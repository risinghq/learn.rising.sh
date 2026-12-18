# Hints

1. `np.roll(u, 1, axis=0)` gives `u[i-1, j]` at position `i, j`. Use `axis=1`
   for the other direction.
2. Add the four rolled copies, subtract `4 * u`, and scale by `r`.
3. Compute every new value from the old array, once per step.
4. Copy the input first, so the caller's array does not change.
