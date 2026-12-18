# Hints

1. The model's derivative with respect to `a` is `exp(-k * t)`.
2. Its derivative with respect to `k` is `-a * t * exp(-k * t)`. Mind the minus
   sign and the factor `a`.
3. `J` has one row per data point and two columns: `np.column_stack([da, dk])`.
4. Use `np.linalg.solve` on the 2 by 2 system. Do not invert the matrix.
5. The residual is data minus model. The step adds to the guess.
