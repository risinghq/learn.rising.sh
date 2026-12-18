# Find where a cycle doubles

In `period_doubling.py`, write `doubling_point(p, lo, hi)`. The file already
holds `step(mu, x)` and `period(mu)`, which returns the cycle length at `mu`.

The cycle of length `p` turns into one of length `2 * p` somewhere between `lo`
and `hi`. Find that value by bisection. Do 30 halvings. At each one, take the
middle `mid`. If `period(mid)` is at most `p`, the split lies above `mid`, so
move `lo` up to it. Otherwise move `hi` down to it. Return `lo` rounded to 3
decimals.

`doubling_point(1, 2.8, 3.1)` is 3.0. `doubling_point(2, 3.3, 3.5)` is 3.449.
