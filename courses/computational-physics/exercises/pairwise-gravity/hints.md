# Hints

1. Build every difference $arrow(r)_j - arrow(r)_i$ at once with broadcasting,
   as in the lesson, then the distances from it.
2. Before you divide, make the diagonal of the cubed distances harmless, so the
   $j = i$ terms come out zero instead of `nan`.
3. Body $i$'s acceleration weighs each difference by the mass of body $j$, the
   one that pulls, then sums over $j$. Give `masses` and the distances a
   trailing axis of length 1 so they broadcast against the `(N, N, 2)`
   differences.
