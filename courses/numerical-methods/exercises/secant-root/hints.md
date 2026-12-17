# Hints

1. The step is `f1 * (x1 - x0) / (f1 - f0)`, where `f0` and `f1` are the values
   at the two points. Subtract it from `x1`.
2. After the step, the old `x1` becomes the new `x0`, and `f1` becomes `f0`.
   Only the new point needs a fresh call to `f`.
3. If `f1` is exactly zero, `x1` is the root. Return it before you check for a
   flat line, or a finished search raises.
4. Check `f1 == f0` before you divide.
