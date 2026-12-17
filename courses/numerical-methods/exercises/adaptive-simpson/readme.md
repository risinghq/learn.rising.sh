# Adaptive Simpson

Write `adaptive_simpson(f, a, b, tol)` in `adaptive_simpson.py`. It returns the
integral of `f` from `a` to `b` with an error near `tol` or below, and spends
its calls to `f` where the function is hard.

On each interval, compare Simpson's rule on the whole interval with the sum of
Simpson's rule on its two halves. Call the difference `d`.

- When `|d| <= 15 * tol`, accept the halves and return `left + right + d / 15`.
- Otherwise split, and give each half the tolerance `tol / 2`.

Evaluate each point once. A half needs its two ends and its middle, and all
three are already known from the level above: only the two new quarter points
cost a call.
