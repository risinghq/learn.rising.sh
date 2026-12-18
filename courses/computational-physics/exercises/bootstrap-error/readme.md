# Bootstrap an error bar

In `bootstrap_error.py`, write
`bootstrap_error(data, stat, n_boot=1000, seed=0)`.

`data` is a 1-D array. `stat` is a function that takes an array and returns one
number, for example `np.mean` or `np.median`.

Draw `n_boot` new samples. Each has `len(data)` points taken from `data` **with
replacement**. Apply `stat` to each sample. Return the standard deviation of
those `n_boot` values.

Use `np.random.default_rng(seed)` so a given seed gives the same answer.
