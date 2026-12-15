# Draw a curve through points

Write `lagrange(xs, ys, x)` in `lagrange.py`. It returns, at `x`, the value of
the polynomial of lowest degree that passes through every point
`(xs[i], ys[i])`.

Build it as a sum over the points. Point `i` adds `ys[i]` times a product over
the other points `j` of `(x - xs[j]) / (xs[i] - xs[j])`. Raise `ValueError` when
two `xs` are equal, since no function passes through two heights at one `x`.
