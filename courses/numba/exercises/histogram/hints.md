# Hints

1. Make the result once, before the loop, with `np.zeros(bins, np.int64)`, and
   add 1 to one of its entries per value.
2. `int(...)` turns the float position into an index. Numba needs the index to
   be an integer.
3. A value equal to `hi` would land in bin `bins`, one past the end. Test for it
   on its own and put it in bin `bins - 1`.
