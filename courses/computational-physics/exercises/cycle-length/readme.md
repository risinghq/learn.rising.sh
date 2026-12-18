# Measure the cycle length

In `cycle_length.py`, write `cycle_length(mu)`. The file already holds
`step(mu, x)`.

Start at $x = 0.2$ and run 20000 steps to drop the start. Call the value $x_0$.
The cycle length is the smallest $p$ from 1 to 32 for which $p$ more steps bring
the orbit back to within $10^(-6)$ of $x_0$. Return $p$. If no $p$ up to 32
works, the orbit is chaotic, and the answer is 0.

At $mu = 2.8$ the answer is 1. At $mu = 3.2$ it is 2.
