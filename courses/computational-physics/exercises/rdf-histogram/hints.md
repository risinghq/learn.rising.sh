# Hints

1. Loop over `i < j` and compute `r` with the minimum image.
2. Find the bin with `int(r / dr)`. Skip pairs with `r >= rmax`.
3. Each pair adds 2 to its bin, so the sum matches the `N` atoms that each see
   their neighbours.
4. The shell volume grows as `r**2`, so far bins need more pairs to reach 1.
