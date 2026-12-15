# The value of Z from counts

Write `z_from_counts(counts, k)`: it takes the dictionary from `get_counts()`
and a qubit index, and returns $chevron.l Z_k chevron.r$ as a number between -1
and

1. Each shot with bit `0` on that qubit adds $+ 1$ and each shot with `1` adds
   $- 1$. The result is the average over all shots. Careful: qubit 0 is the
   **rightmost** character of the string. For example, with `{"00": 3, "01": 1}`
   and `k = 0` it returns 0.5.
