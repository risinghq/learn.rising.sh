@testset "a straight line is exact with one interval" begin
    @test trapezoid(x -> 2x + 1, 0, 3, 1) ≈ 12
end

@testset "x² from 0 to 1 with 4 intervals" begin
    @test trapezoid(x -> x^2, 0, 1, 4) ≈ 0.34375
end

@testset "sin from 0 to π with 100 intervals" begin
    @test trapezoid(sin, 0, π, 100) ≈ 2 atol = 2e-4
    @test trapezoid(sin, 0, π, 100) < 2
end

@testset "the error falls four times when n doubles" begin
    gap(n) = abs(trapezoid(exp, 0, 1, n) - (ℯ - 1))
    @test gap(20) / gap(40) ≈ 4 rtol = 1e-2
end
