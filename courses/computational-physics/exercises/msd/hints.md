# Hints

1. Subtract each walker's first position: `paths - paths[:, :1]`.
2. Square the result before you average. The plain average of the displacements
   is close to zero for any walk.
3. Average over the walkers, which is axis 0: `.mean(axis=0)`.
