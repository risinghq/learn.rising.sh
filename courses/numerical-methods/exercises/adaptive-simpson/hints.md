# Hints

1. Write a helper that takes the interval, the three known values `f(a)`,
   `f(m)`, `f(b)`, the whole-interval Simpson value and `tol`.
2. The helper calls `f` twice, at the middles of the two halves, and passes the
   values down when it recurses.
3. Cap the depth, say at 50, so a function with a jump cannot recurse forever.
