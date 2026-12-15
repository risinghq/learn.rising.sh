using Random, Statistics

function estimate(f, n, rng)
    # your code here
    return (0.0, 0.0)
end

m, e = estimate(x -> x, 10_000, Xoshiro(1))
println("mean: ", round(m; digits = 2), " error bar below 0.01: ", e < 0.01)
