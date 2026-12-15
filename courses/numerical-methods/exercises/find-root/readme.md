# Find a root by halving

Write `bisect(f, a, b, tol)` in `find_root.py`. It returns a point within `tol`
of a root of `f` in `[a, b]`.

Keep a bracket `[lo, hi]` where `f` changes sign. Look at the midpoint and keep
the half that still changes sign. Stop when the bracket is narrower than `tol`
and return its middle. When `f(a)` and `f(b)` have the same sign and neither is
zero, there is no bracket: raise `ValueError`.
