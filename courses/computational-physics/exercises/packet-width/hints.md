# Hints

1. `p = np.abs(psi) ** 2`, then `p = p / p.sum()`.
2. The mean position is `(x * p).sum()`.
3. The width is the square root of the average squared distance from the mean.
