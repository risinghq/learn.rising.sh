# Hints

1. Compute `c = 2 ** (1 / 3)` first. Then `w1 = 1 / (2 - c)` and
   `w0 = -c / (2 - c)`.
2. `w0` is negative. The weights `w1 + w0 + w1` add up to 1.
3. Loop over `(w1, w0, w1)` and replace `state` with `leapfrog(state, w * dt)`.
