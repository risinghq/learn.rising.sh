# Hints

1. The angles `(2 * i + 1) * pi / (2 * n)` are the midpoints of `n` equal slices
   of the half circle from 0 to `pi`. Their cosines lie strictly between -1
   and 1.
2. Map each `t` in `[-1, 1]` to `(a + b) / 2 + (b - a) / 2 * t`.
3. With `n = 1` the only angle is `pi / 2`, whose cosine is 0, so the point is
   the middle of the interval.
