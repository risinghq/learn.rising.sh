# Hints

1. Run 20000 steps first. Keep that value as `start`.
2. Step the orbit one at a time from `start`, with `p` counting 1, 2, 3, and so
   on.
3. After each step, compare with `start`: `abs(x - start) < 1e-6`.
4. Return `p` at the first match. Return 0 after the loop.
