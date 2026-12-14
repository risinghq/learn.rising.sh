@testset "the slope of x at any point is 1" begin
    @test derivative(x -> x, 3.0) == 1
end

@testset "a product follows the product rule" begin
    @test Dual(2, 3) * Dual(5, 7) == Dual(10, 29)
    @test derivative(x -> 3x * x + 2x, 2.0) == 14
end

@testset "sin carries the inner slope" begin
    @test sin(Dual(0, 2)) == Dual(0, 2)
    @test derivative(x -> sin(2x), 0.0) == 2
end

@testset "exp carries the inner slope" begin
    @test exp(Dual(0, 3)) == Dual(1, 3)
end

@testset "x sin(x) at 1" begin
    @test derivative(x -> x * sin(x), 1.0) ≈ sin(1) + cos(1)
end

@testset "exp(sin(x)) at π" begin
    @test derivative(x -> exp(sin(x)), Float64(π)) ≈ -1
end
