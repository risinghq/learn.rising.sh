# Measure the Lyapunov exponent

In `lyapunov.py`, write `lyapunov(mu)`. The file already holds `step(mu, x)` and
imports `log`.

Start at $x = 0.2$ and run 500 steps to drop the start. Then run 20000 more
steps. After each step, add $ln |mu (1 - 2 x)|$ for the new $x$. Return the sum
divided by 20000, rounded to 3 decimals.

At $mu = 2.8$ the answer is -0.223. At $mu = 3.9$ it is 0.497.
