# Hints

1. `a[i, j]` and `a[i, j + 1]` are next to each other in memory; `a[i + 1, j]`
   is a whole row away.
2. The sums do not have to be finished one column at a time. Each row can add
   its values into all of `out` at once.
3. Swap the two `for` lines, so `i` is the outer loop and `j` the inner one.
