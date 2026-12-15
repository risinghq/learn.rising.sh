using Random, Statistics

@testset "the mean of a uniform draw is one half" begin
    m, _ = estimate(x -> x, 100_000, Xoshiro(2))
    @test m ≈ 0.5 atol = 0.01
end

@testset "the error bar matches the exact value" begin
    _, e = estimate(x -> x, 10_000, Xoshiro(2))
    @test e ≈ sqrt(1 / 12 / 10_000) rtol = 0.1
end

@testset "a hundred times the draws gives a tenth of the error" begin
    _, small = estimate(x -> x, 400, Xoshiro(5))
    _, large = estimate(x -> x, 40_000, Xoshiro(5))
    @test small / large ≈ 10 rtol = 0.25
end

@testset "a constant function has no error" begin
    m, e = estimate(x -> 3.0, 100, Xoshiro(1))
    @test m == 3.0
    @test e == 0.0
end

@testset "the generator is the one passed in" begin
    @test estimate(x -> x, 50, Xoshiro(9)) == estimate(x -> x, 50, Xoshiro(9))
end
