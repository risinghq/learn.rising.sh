using Random, Statistics

function estimate(f, n, rng)
    values = [f(rand()) for _ in 1:n]
    return (mean(values), std(values) / sqrt(n))
end
