# Choose where to measure

Write `chebyshev_points(n, a, b)` in `chebyshev_points.py`. It returns the `n`
Chebyshev points on `[a, b]`, in any order.

On `[-1, 1]` point `i` is `cos((2 * i + 1) * pi / (2 * n))` for `i` from 0 to
`n - 1`. Stretch and shift them to `[a, b]`: multiply by `(b - a) / 2` and add
`(a + b) / 2`. None of the points is an endpoint.
