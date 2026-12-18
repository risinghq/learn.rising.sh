# Fit a straight line

In `fit_line.py`, write `fit_line(x, y)`.

`x` and `y` are 1-D arrays of the same length. Find the line `y = m x + b` that
minimises the sum of squared vertical distances to the points.

Return the tuple `(m, b)`: slope first, then intercept. Solve the two normal
equations yourself. Do not call `np.polyfit`.
