# Hints

1. Drop the first 500 steps with a loop that only calls `step`.
2. In the main loop, call `step`, then add `log(abs(mu * (1 - 2 * x)))` to a
   running total.
3. Divide the total by 20000, not by 20500.
4. Return `round(total / 20000, 3)`.
