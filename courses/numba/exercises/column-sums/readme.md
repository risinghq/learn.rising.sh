# Column sums in row order

`column_sums(a)` in `column_sums.py` returns one sum per column of the 2D array
`a`. It gives the right answer, but its inner loop runs down a column, so each
step jumps a whole row ahead in memory.

Make it at least 1.5 times as fast on a 2000 by 2000 array without changing the
result. Keep `@njit`, and keep it a loop: the grade times it against the same
loop in its current order.
