# Hints

1. Loop 30 times. Do not stop early.
2. Set `mid = (lo + hi) / 2`.
3. When `period(mid) <= p`, assign `lo = mid`. Otherwise assign `hi = mid`.
4. Return `round(lo, 3)`.
