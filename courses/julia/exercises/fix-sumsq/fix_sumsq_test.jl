@testset "the squares of 1, 2, 3" begin
    @test sumsq([1, 2, 3]) == 14
end

@testset "the compiler knows the type for Float64" begin
    @test (@inferred sumsq([0.5, 1.5])) == 2.5
end

@testset "the compiler knows the type for Float32" begin
    @test (@inferred sumsq(Float32[0.5, 1.5])) isa Float32
end

@testset "integers stay integers" begin
    @test (@inferred sumsq([1, 2])) isa Int
end
