using Random, Statistics

function ball_volume(d, n, rng)
    hits = [sum(abs2, 2 .* rand(rng, d) .- 1) < 1 for _ in 1:n]
    return (2^d * mean(hits), 2^d * std(hits) / sqrt(n))
end

v, e = ball_volume(6, 100_000, Xoshiro(1))
println("6-d ball: ", round(v; digits = 2), " ± ", round(e; digits = 2))
