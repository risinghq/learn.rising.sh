# Hints

1. `np.roll(u, 1)` gives `u[i-1]` at position `i`. `np.roll(u, -1)` gives
   `u[i+1]`.
2. Choose the neighbour from the sign of `courant`. Take its magnitude for the
   weight, so the weight is never negative.
3. Compute every new value from the old array. Do not update `u` in place while
   you read it.
4. Copy the input first, so the caller's array does not change.
