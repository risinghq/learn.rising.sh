# Hints

1. The number of $+1$ readings is binomial:
   `rng.binomial(shots, (1 + value) / 2)`.
2. With $k$ readings of $+1$ and `shots - k` of $-1$, the average is $(k - (N -
   k)) / N = 2 k / N - 1$.
3. A Gaussian draw, even clipped to $[-1, 1]$, does not land on the values $N$
   shots can give.
