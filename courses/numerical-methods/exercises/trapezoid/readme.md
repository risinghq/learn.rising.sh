# Add up the trapezoids

Write `trapezoid(f, a, b, n)` in `trapezoid.py`. It cuts `[a, b]` into `n` equal
slices and returns the total area of the trapezoids under `f`.

With `h = (b - a) / n`, the ends count half and the `n - 1` points between them
count in full: `h * (f(a) / 2 + f(a + h) + ... + f(b - h) + f(b) / 2)`.
