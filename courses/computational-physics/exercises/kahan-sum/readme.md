# Kahan summation

In `kahan_sum.py`, write `kahan_sum(values)`. It adds the numbers in `values`
and keeps what each addition drops.

Keep two floats, `total` and `lost`, both starting at 0. For each value `x`:

1. `y = x - lost`
2. `t = total + y`
3. `lost = (t - total) - y`
4. `total = t`

Return `total`.
