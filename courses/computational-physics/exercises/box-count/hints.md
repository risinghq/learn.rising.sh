# Hints

1. A set keeps one copy of each item. Put a `(column, row)` pair in it for every
   point.
2. `math.floor(x / size)` gives the column. For `-0.5 / 1.0` it gives `-1`.
3. `int(x / size)` cuts toward zero, so `-0.5` and `0.5` land in the same box.
   Use `math.floor`.
