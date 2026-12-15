using Random

function estimate_pi(n, rng)
    x = rand(rng, n)
    y = rand(rng, n)
    return sum(x .^ 2 .+ y .^ 2 .< 1) / n
end
