# Hints

1. Make the result with `np.zeros(walkers, np.int64)`, seed once, then loop over
   the walkers and their steps.
2. `np.random.random() < 0.5` is a fair coin. Add 1 when it is true and subtract
   1 when it is not.
3. Seed once before the loops with `np.random.seed(seed)`. Seeding inside the
   walker loop would give every walker the same walk.
