# Hints

1. `values = [f(rand(rng)) for _ in 1:n]` draws the samples.
2. `mean` and `std` come from the `Statistics` standard library. Add
   `using Statistics` at the top.
3. `std` is the standard deviation of one draw. Divide it by `sqrt(n)`.
