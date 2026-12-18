# Hints

1. The minimum has two conditions: the derivatives of the squared error with
   respect to `m` and `b` are zero.
2. They give `m = sum((x - xbar) * (y - ybar)) / sum((x - xbar)**2)`.
3. Then `b = ybar - m * xbar`, so the line passes through the mean point.
4. The error is vertical. Do not swap `x` and `y`.
