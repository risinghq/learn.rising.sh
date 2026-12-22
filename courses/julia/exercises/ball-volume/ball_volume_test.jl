using Random, Statistics

@testset "the disc has area π" begin
    v, e = ball_volume(2, 100_000, Xoshiro(3))
    @test abs(v - π) < 4e
end

@testset "the 6-d ball has volume π³/6" begin
    v, e = ball_volume(6, 100_000, Xoshiro(3))
    @test abs(v - π^3 / 6) < 4e
end

@testset "the error bar matches the exact spread of a hit" begin
    p = π^3 / 6 / 2^6
    _, e = ball_volume(6, 100_000, Xoshiro(4))
    @test e ≈ 2^6 * sqrt(p * (1 - p) / 100_000) rtol = 0.05
end

@testset "a hundred times the points gives a tenth of the error bar" begin
    _, small = ball_volume(3, 1_000, Xoshiro(5))
    _, large = ball_volume(3, 100_000, Xoshiro(5))
    @test small / large ≈ 10 rtol = 0.2
end

@testset "the generator is the one passed in" begin
    # Two generators often agree on one hit count, but not on five in a row.
    runs(rng) = [ball_volume(4, 500, rng) for _ in 1:5]
    @test runs(Xoshiro(9)) == runs(Xoshiro(9))
end
