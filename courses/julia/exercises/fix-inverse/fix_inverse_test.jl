using LinearAlgebra

hilbert(n) = [1 / (i + j - 1) for i in 1:n, j in 1:n]

@testset "a small system" begin
    A = [2.0 1.0; 1.0 3.0]
    @test solve_columns(A, [1.0 0.0; 2.0 1.0]) ≈ [0.2 -0.2; 0.6 0.4]
end

@testset "a matrix that is not symmetric" begin
    A = [4.0 1.0 0.0; 2.0 5.0 1.0; 0.0 3.0 6.0]
    X = [1.0 2.0; -1.0 0.5; 3.0 1.0]
    @test solve_columns(A, A * X) ≈ X
end

@testset "one column per right-hand side" begin
    @test size(solve_columns(hilbert(5), ones(5, 3))) == (5, 3)
end

@testset "the residual stays at rounding level on hilbert(12)" begin
    H = hilbert(12)
    B = H * [ones(12) collect(1.0:12) (-1.0) .^ (1:12)]
    X = solve_columns(H, B)
    for j in 1:3
        @test norm(H * X[:, j] - B[:, j]) / norm(B[:, j]) < 1e-14
    end
end
