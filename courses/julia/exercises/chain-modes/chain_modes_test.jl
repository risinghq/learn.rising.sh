@testset "one mass between two walls" begin
    @test chain_frequencies(1) ≈ [sqrt(2)]
end

@testset "two masses" begin
    @test chain_frequencies(2) ≈ [1, sqrt(3)]
end

@testset "the five modes follow the closed form" begin
    exact = [2sin(k * π / 12) for k in 1:5]
    @test chain_frequencies(5) ≈ exact
end

@testset "the frequencies come smallest first" begin
    f = chain_frequencies(8)
    @test issorted(f)
    @test length(f) == 8
end

@testset "a long chain has a lowest mode near π / n" begin
    @test chain_frequencies(1000)[1] ≈ 2sin(π / 2002)
end
