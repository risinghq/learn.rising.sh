using Random

function estimate_pi(n, rng)
    x = rand(rng, n)
    y = rand(rng, n)
    return 4 * sum(x .^ 2 .+ y .^ 2 .< 1) / n
end

println("estimate: ", estimate_pi(100_000, Xoshiro(1)))
