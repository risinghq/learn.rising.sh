# Hints

1. `rng.integers(0, n, size=n)` gives indices with replacement. `data[idx]` is
   one resample.
2. Resample the whole data set each time, not half of it.
3. Collect the `n_boot` values of `stat` in a list or array, then call `np.std`
   once.
4. The result is an error bar, so it is not the mean of the statistic.
