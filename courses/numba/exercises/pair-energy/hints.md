# Hints

1. The loop is already the kind Numba compiles well: numbers, an array and
   `range`. It needs no rewrite.
2. Import `njit` from `numba` and put `@njit` on the line above `def energy`.
