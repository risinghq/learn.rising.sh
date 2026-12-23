using LinearAlgebra

stiff = [-500.5 499.5; 499.5 -500.5]
start = [2.0, 0.0]
relative(y, T) = norm(y - exp(stiff * T) * start) / norm(exp(stiff * T) * start)

@testset "one equation divides by 1 + λ dt each step" begin
    @test backward_euler(fill(-50.0, 1, 1), [1.0], 0.1, 10) ≈ [(1 / 6)^10]
end

@testset "a step far past the explicit limit stays accurate" begin
    @test relative(backward_euler(stiff, start, 0.01, 100), 1.0) < 0.01
end

@testset "the error halves with the step" begin
    coarse = relative(backward_euler(stiff, start, 0.01, 100), 1.0)
    fine = relative(backward_euler(stiff, start, 0.005, 200), 1.0)
    @test 1.8 < coarse / fine < 2.2
end

@testset "the starting state stays as it was" begin
    y0 = [2.0, 0.0]
    backward_euler(stiff, y0, 0.01, 5)
    @test y0 == [2.0, 0.0]
end
