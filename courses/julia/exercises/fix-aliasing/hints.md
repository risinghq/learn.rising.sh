# Hints

1. `push!` stores a reference to the array, not a copy of its numbers.
2. `y .= step(y)` writes into the one array `y` points to, so every stored
   reference sees the change.
3. Let `step` build a fresh array for each state, and store a `copy` of `y0` so
   the caller's vector is safe.
