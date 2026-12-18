# Hints

1. `rand(rng, d)` gives a point in `[0, 1]^d`. `2 .* rand(rng, d) .- 1` moves it
   to `[-1, 1]^d`.
2. `sum(abs2, p) < 1` is `true` when `p` is inside the ball. Collect one `Bool`
   per point; `mean` and `std` treat them as 0 and 1.
3. Multiply both the mean and the error bar by `2^d`, and divide the standard
   deviation by `sqrt(n)`.
