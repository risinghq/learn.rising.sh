# Hints

1. `d = math.dist(a, b)` is the gap before the move.
2. The new point is `a` plus the old offset `b - a`, scaled by `d0 / d`.
3. Scale the offset, not `b` itself. Scaling `b` moves it toward the origin.
