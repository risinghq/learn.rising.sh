# Hints

1. Compute four slopes: `k1 = f(y)`, then `k2` and `k3` at the midpoint, then
   `k4` at the end.
2. `k2` uses `y + 0.5 * dt * k1`. `k3` uses `y + 0.5 * dt * k2`. `k4` uses
   `y + dt * k3`.
3. The new state is `y + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)`. Write a small
   helper that adds a scaled list to another so you do not repeat the loop.
