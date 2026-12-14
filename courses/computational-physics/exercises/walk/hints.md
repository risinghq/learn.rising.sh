# Hints

1. `rng = np.random.default_rng(seed)` makes the generator.
   `rng.choice([-1, 1], size=(walkers, steps))` draws all the steps at once.
2. A position is the sum of the steps so far: `np.cumsum(moves, axis=1)`.
3. Put a column of zeros in front with `np.zeros((walkers, 1), dtype=int)` and
   `np.concatenate(..., axis=1)`.
