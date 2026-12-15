using Random

function estimate_pi(n, rng)
    x = rand(rng, n)
    y = rand(rng, n)
    return 4 * sum(x .+ y .< 1) / n
end
