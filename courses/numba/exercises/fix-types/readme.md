# A function that will not compile

`rescale(values, lo, hi)` in `fix_types.py` maps a float array linearly onto the
range from `lo` to `hi`: the smallest value becomes `lo` and the largest becomes
`hi`. When every value is equal there is no spread to map, and the result is an
array of the same length with `lo` in every place.

The starter has `@njit` and fails on its first call with a `TypingError`. Read
the error, find the line it names, and fix the function. Keep `@njit`.
