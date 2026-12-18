using Random, Statistics

function ball_volume(d, n, rng)
    hits = [sum(abs2, 2 .* rand(d) .- 1) < 1 for _ in 1:n]
    return (2^d * mean(hits), 2^d * std(hits) / sqrt(n))
end
