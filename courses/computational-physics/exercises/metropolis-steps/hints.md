# Hints

1. Copy the list first: `spins = spins[:]`.
2. Compute the cost from the current copy, inside the loop, so later trials see
   earlier flips.
3. Flip with `spins[i] = -spins[i]`.
