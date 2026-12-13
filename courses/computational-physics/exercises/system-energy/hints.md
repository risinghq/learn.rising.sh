# Hints

1. The energy has two parts: one term per body for the motion, one term per pair
   for the pull.
2. For the kinetic part, square each velocity row and sum it to get $v_i^2$.
3. For the potential part, `np.triu_indices(N, 1)` gives every pair once, as two
   index arrays. Index the positions and the masses with them, then compute the
   distances and the sum.
