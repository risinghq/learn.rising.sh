# Hints

1. One step is `step = f(x) / df(x)` and then `x -= step`.
2. Stop on `abs(step) < tol`, not on `abs(f(x)) < tol`. The step is the size of
   the last correction.
3. Check `df(x) == 0` before you divide.
4. `for _ in range(limit)` makes the step limit natural. Raise after the loop.
