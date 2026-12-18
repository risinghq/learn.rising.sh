# Hints

1. The radius comes from `u1`, the angle from `u2`.
2. `r` has a factor `-2`. The square root needs `np.log(u1)` to be negative, so
   the sign inside is minus.
3. Stack the two arrays with `np.concatenate([x, y])`. Cosines first.
