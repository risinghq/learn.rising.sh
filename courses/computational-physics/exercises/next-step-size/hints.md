# Hints

1. Compute `factor = 0.9 * (tol / error) ** 0.2`.
2. A big error makes `tol / error` small, so the step shrinks.
3. Limit `factor` to the range 0.2 to 5 with `min` and `max`, then multiply by
   `h`.
