@testset "constant source gives a parabola" begin
    n = 9
    x = (1:n) ./ (n + 1)
    @test solve_poisson(x -> 1.0, n) ≈ x .* (1 .- x) ./ 2
end

@testset "a sine source gives a sine" begin
    n = 100
    x = (1:n) ./ (n + 1)
    u = solve_poisson(x -> π^2 * sin(π * x), n)
    @test maximum(abs.(u .- sin.(π .* x))) < 1e-3
end

@testset "the answer has one value per interior point" begin
    @test length(solve_poisson(x -> x, 7)) == 7
end

@testset "a long grid finishes" begin
    u = solve_poisson(x -> 1.0, 200_000)
    @test length(u) == 200_000
    @test maximum(u) ≈ 0.125 atol = 1e-6
end
