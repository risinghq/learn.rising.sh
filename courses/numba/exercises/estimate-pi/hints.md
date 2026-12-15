# Hints

1. Loop `n` times, draw `x` and `y` with `np.random.random()`, and count the
   points inside.
2. `np.random.seed(seed)` inside an `@njit` function seeds Numba's generator.
   Calling it outside seeds NumPy's generator, and compiled code ignores that
   one.
3. Seed first, then loop, then return `4.0 * inside / n`.
