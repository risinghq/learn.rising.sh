# Hints

1. Find the midpoint `mid = (lo + hi) / 2` and `f(lo)`.
2. If `f(mid)` has the same sign as `f(lo)`, the root is in the upper half, so
   move `lo` up. Otherwise move `hi` down.
3. Two values have the same sign when their product is positive.
4. Loop with `while hi - lo > tol`.
