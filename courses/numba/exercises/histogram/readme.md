# A histogram in one pass

In `histogram.py`, write `counts(values, lo, hi, bins)`. It splits `[lo, hi]`
into `bins` bins of equal width and returns a NumPy array of `bins` integers:
how many of `values` fall in each.

A value `v` with `lo <= v < hi` goes in bin `int((v - lo) / (hi - lo) * bins)`.
A value equal to `hi` goes in the last bin, as `np.histogram` does. Values
outside `[lo, hi]` are left out.

Keep `@njit`: the grade asks for 40 times the speed of the same loop in plain
Python.
