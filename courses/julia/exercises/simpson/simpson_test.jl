@testset "a cubic is exact with two intervals" begin
    @test simpson(x -> x^3, 0, 2, 2) ≈ 4
    @test simpson(x -> x^2, 0, 1, 2) ≈ 1 / 3
end

@testset "sin from 0 to π with 10 intervals" begin
    @test simpson(sin, 0, π, 10) ≈ 2 atol = 2e-4
    @test simpson(sin, 0, π, 10) > 2
end

@testset "an odd number of intervals is refused" begin
    @test_throws ArgumentError simpson(sin, 0, π, 9)
end

@testset "the error falls sixteen times when n doubles" begin
    gap(n) = abs(simpson(exp, 0, 1, n) - (ℯ - 1))
    @test gap(10) / gap(20) ≈ 16 rtol = 1e-2
end
