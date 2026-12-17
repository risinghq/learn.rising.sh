# Find a root without the derivative

Write `secant(f, x0, x1, tol, limit)` in `secant_root.py`. Start from the two
points `x0` and `x1`. Each step moves to where the line through the last two
points crosses zero, then forgets the older point. Return the new point once a
step is smaller than `tol`.

Call `f` once per step: keep the value at the older point from the step before.

Raise `ValueError` when `f` has the same value at both points, since the line is
flat, and when `limit` steps have not reached `tol`.
