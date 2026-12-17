# Newton inside a bracket

Write `safe_root(f, df, a, b, tol)` in `safe_root.py`. `df` is the derivative of
`f`. Raise `ValueError` when `f(a)` and `f(b)` have the same sign.

Start at the midpoint. At each guess, evaluate `f`, and replace the end of the
bracket whose value has the same sign. Then take a Newton step from the guess.
Keep it when it lands strictly inside the bracket; otherwise move to the
midpoint. Stop when the bracket is shorter than `tol` or a step is.
