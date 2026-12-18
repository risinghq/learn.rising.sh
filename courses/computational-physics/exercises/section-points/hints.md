# Hints

1. Set `dt = 2 * pi / DRIVE / 200` and keep `t` as a running total.
2. An inner loop of 200 calls to `rk4` is one push period. The outer loop runs
   100 periods.
3. Keep a point only when the period number is at least 60.
4. A `set` of `(round(wrapped, 2), round(omega, 2))` pairs drops repeats.
5. Return `len(seen)`.
