# Hints

1. Keep two states, `a` and `b`, and update both in the same loop.
2. The distance is `math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))`.
3. Count the steps instead of adding `dt` to a float each time, so the returned
   time is exact: `step * dt`.
