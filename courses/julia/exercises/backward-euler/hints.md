# Hints

1. The matrix `I − dt·A` is the same at every step. `I` from `LinearAlgebra`
   takes the size of `A` on its own.
2. Factor it once with `F = lu(I - dt * A)`, then write `y = F \ y` in the loop.
   Each solve then costs about `n²` work instead of `n³`.
3. `ldiv!(F, y)` saves the allocation, but it overwrites the array the caller
   passed in.
