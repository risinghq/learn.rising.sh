using Random, Statistics

function estimate(f, n, rng)
    values = [f(rand(rng)) for _ in 1:n]
    return (mean(values), std(values) / n)
end
