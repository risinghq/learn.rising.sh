# Hints

1. Loop over `i < j`, so each pair counts once.
2. Add the force to `i` and subtract it from `j`. The total force is then zero.
3. Compare `r2 = d @ d` with `rc**2` and skip the square root for far pairs.
