# Hints

1. `range(a, b; length = n + 1)` gives the `n + 1` points, ends included.
2. `f.(x)` evaluates `f` at every point and returns a vector `y`.
3. The sum of all of `y` counts both ends in full, so take half of `y[1]` and
   `y[end]` back off.
