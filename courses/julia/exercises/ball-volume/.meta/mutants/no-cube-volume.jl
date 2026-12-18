using Random, Statistics

function ball_volume(d, n, rng)
    hits = [sum(abs2, 2 .* rand(rng, d) .- 1) < 1 for _ in 1:n]
    return (mean(hits), std(hits) / sqrt(n))
end
