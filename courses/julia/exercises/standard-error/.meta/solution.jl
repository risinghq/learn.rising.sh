using Random, Statistics

function estimate(f, n, rng)
    values = [f(rand(rng)) for _ in 1:n]
    return (mean(values), std(values) / sqrt(n))
end

m, e = estimate(x -> x, 10_000, Xoshiro(1))
println("mean: ", round(m; digits = 2), " error bar below 0.01: ", e < 0.01)
