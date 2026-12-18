# Hints

1. `vel[:T - k]` and `vel[k:]` hold the pairs `k` frames apart. Use `T - k`,
   since `vel[:-0]` is empty.
2. Sum the products over the last axis, then take the mean over the rest.
3. Divide by the number of pairs that exist, not by `T`.
