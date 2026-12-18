# Hints

1. Start from `out = u.copy()`. The copy already holds the edges, so the loop
   only fills the interior.
2. Read every neighbour from `u` and write only to `out`. Reading from `out`
   picks up values this step already changed.
3. Loop `i` over `range(1, u.shape[0] - 1)` outside and `j` over
   `range(1, u.shape[1] - 1)` inside, so each row is read in memory order.
