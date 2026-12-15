# Hints

1. The points are `a + i * h` for `i` from 0 to `n`.
2. Sum the inner points with `range(1, n)`. The end points have no loop.
3. A common mistake counts the ends in full. That adds `h * (f(a) + f(b)) / 2`
   too much.
