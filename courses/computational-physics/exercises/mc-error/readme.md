# Error bar

In `mc_error.py`, write `integral_with_error(f, a, b, uniforms)`. Return the
pair `(estimate, error)`.

The estimate is the Monte Carlo integral from the last exercise. The error is
`(b - a) * s / sqrt(N)`. Here `N` is the number of points and `s` is the sample
standard deviation of the values `f(x)`, which divides by `N - 1`.
