using Random, Statistics

function ball_volume(d, n, rng)
    # your code here
    return (0.0, 0.0)
end

v, e = ball_volume(6, 100_000, Xoshiro(1))
println("6-d ball: ", round(v; digits = 2), " ± ", round(e; digits = 2))
