# Hints

1. Build both sums in one loop. Each term shares the factor
   `w[i] / (x - xs[i])`.
2. Check `x == xs[i]` before you divide, and return `ys[i]` at once.
3. `weights` is the Lagrange denominator from the interpolation lesson, turned
   upside down.
