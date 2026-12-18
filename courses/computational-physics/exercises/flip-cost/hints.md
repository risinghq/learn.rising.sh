# Hints

1. Python's `spins[i - 1]` already wraps for `i = 0`.
2. For the right neighbour use `spins[(i + 1) % len(spins)]`.
3. A flip that lines a spin up with its neighbours lowers the energy, so the
   cost is negative.
