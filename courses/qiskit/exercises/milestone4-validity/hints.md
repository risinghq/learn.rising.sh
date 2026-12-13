# Hints

1. The exact curve uses `exp(-i H dt)` from `|0…0⟩`, as in the first exercise of
   the milestone.
2. Complete `exact_curve`, then walk through the instants in `validity_time`.
3. The shape is `if abs(noisy[k] - exact[k]) > ___: return k * ___`.
