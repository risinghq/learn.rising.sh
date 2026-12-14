# Hints

1. `out = ...` binds a new array to the local name and leaves the caller's array
   alone. Write to `out[i]` instead.
2. `cumsum(xs)` builds a new array, so it allocates. Keep a running total in a
   loop.
3. Start the total at `zero(eltype(out))` so it has the type of the entries from
   the first step.
