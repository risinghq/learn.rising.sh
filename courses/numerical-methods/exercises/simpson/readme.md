# Fit parabolas under the curve

Write `simpson(f, a, b, n)` in `simpson.py`. It cuts `[a, b]` into `n` equal
slices and returns Simpson's estimate of the area under `f`:

`h / 3 * (f0 + 4 * f1 + 2 * f2 + 4 * f3 + ... + 4 * f(n-1) + fn)`

where `fi = f(a + i * h)` and `h = (b - a) / n`. Parabolas span two slices, so
raise `ValueError` when `n` is odd.
