# A histogram on every core

`counts(values, lo, hi, bins)` in `histogram_parallel.py` is the histogram from
the nopython lesson: it splits `[lo, hi]` into `bins` equal bins, counts a value
equal to `hi` in the last one, and leaves out values outside the range. It runs
on one core.

Make it run on all of Numba's threads and still return exactly the counts
`np.histogram` gives. The grade checks 2,000,000 values and measures how many
cores the function keeps busy: it needs at least 1.25 on average.
