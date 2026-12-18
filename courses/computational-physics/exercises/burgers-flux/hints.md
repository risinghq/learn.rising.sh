# Hints

- `np.roll(f, 1)` gives `f[i-1]` at position `i`.
- Rebuild `f` from the new `u` at every step.
- Work on a copy: `u = u.copy()` before the loop.
