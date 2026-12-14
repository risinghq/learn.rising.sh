# Find the order of a method

`order.py` already has `final_error(method, dt)` from the last exercise. Write
`observed_order(method, dt=0.01)`. It measures the error with the step `dt` and
with the step `dt / 2`, and returns the exponent `p` for which the error is
proportional to `dt` to the power `p`.

Halving the step divides the error by `2**p`, so `p` is the base-2 logarithm of
the ratio of the two errors.
