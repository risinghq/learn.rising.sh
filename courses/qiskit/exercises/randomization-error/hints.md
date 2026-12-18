# Hints

1. `bits.mean(axis=1)` averages over the shots and leaves one value per
   randomization.
2. `np.std(means, ddof=1)` divides by the number of values minus one.
