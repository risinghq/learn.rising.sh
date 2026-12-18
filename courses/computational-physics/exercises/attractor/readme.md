# Find the long-run values

In `attractor.py`, write `attractor(mu)`. The file already holds `step(mu, x)`,
one step of the logistic map.

Start at $x = 0.2$. Run 2000 steps and drop them. Then run 64 more steps and
return the values that appear, each rounded to 4 decimals, with no repeats, in
increasing order.

At $mu = 2.8$ the answer is `[0.6429]`. At $mu = 3.2$ it is `[0.513, 0.7995]`.
