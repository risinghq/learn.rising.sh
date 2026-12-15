# Hints

1. Make the result once with `np.empty((len(im), len(re)), np.int64)`, then loop
   over rows and columns and fill it.
2. Numba compiles complex numbers: `complex(re[col], im[row])`, `z * z + c` and
   `abs(z)` all work inside `@njit`.
3. Set the count to `limit` before the inner loop. When $| z | > 2$, store the
   step and `break`, so each point stops as soon as it escapes.
