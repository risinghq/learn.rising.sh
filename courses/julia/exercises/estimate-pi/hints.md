# Hints

1. `rand(rng, n)` draws `n` numbers from the generator you pass in. Call
   `rand(rng, n)` once for `x` and once for `y`.
2. `sum(x .^ 2 .+ y .^ 2 .< 1)` counts the hits, because `true` adds as 1.
3. Without a factor of 4 you estimate π/4.
