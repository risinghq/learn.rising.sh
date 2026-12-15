# Find a root with the tangent

Write `newton(f, df, x0, tol, limit)` in `newton_root.py`. `df` is the
derivative of `f`. Start at `x0`. Move by `f(x) / df(x)` against the slope each
step. Return `x` once a step is smaller than `tol`.

Raise `ValueError` when `limit` steps have not reached `tol`, and when `df(x)`
is zero, since the tangent never crosses the axis.
