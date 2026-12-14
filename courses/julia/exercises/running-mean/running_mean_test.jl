using Statistics

@testset "the means of 2, 4, 6, 8" begin
    out = zeros(4)
    @test running_mean!(out, [2.0, 4.0, 6.0, 8.0]) == [2, 3, 4, 5]
end

@testset "fills the array it was given" begin
    out = zeros(3)
    running_mean!(out, [1.0, 2.0, 3.0])
    @test out == [1, 1.5, 2]
end

@testset "leaves the input unchanged" begin
    xs = [1.0, 2.0, 3.0]
    running_mean!(zeros(3), xs)
    @test xs == [1, 2, 3]
end

@testset "the last entry is the mean of all" begin
    xs = rand(1000)
    @test running_mean!(similar(xs), xs)[end] ≈ mean(xs)
end

@testset "allocates nothing once compiled" begin
    xs = rand(10_000)
    out = similar(xs)
    running_mean!(out, xs)
    @test (@allocated running_mean!(out, xs)) == 0
end
