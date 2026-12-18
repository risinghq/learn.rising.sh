# Find a root

In `find_root.py`, write `find_root(f, lo, hi, tol=1e-10)` by bisection.

The function `f` is continuous, and `f(lo)` and `f(hi)` have opposite signs. So
`f` has a root between them. Halve the interval again and again. Keep the half
where the sign still changes. Stop when the interval is shorter than `tol`, and
return its midpoint.

The function may rise or fall across the root.
