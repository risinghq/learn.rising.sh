using Random

function estimate_pi(n, rng)
    x = rand(n)
    y = rand(n)
    return 4 * sum(x .^ 2 .+ y .^ 2 .< 1) / n
end
