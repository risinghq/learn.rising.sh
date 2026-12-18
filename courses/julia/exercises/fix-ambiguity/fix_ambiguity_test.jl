@testset "feet plus feet is feet" begin
    sum = Feet(3) + Feet(4)
    @test sum isa Feet
    @test sum.v ≈ 7
end

@testset "a sum with feet in it stays in feet" begin
    @test Meters(FOOT) + Feet(1) isa Feet
    @test (Meters(FOOT) + Feet(1)).v ≈ 2
    @test Feet(1) + Meters(FOOT) isa Feet
    @test (Feet(1) + Meters(FOOT)).v ≈ 2
end

@testset "meters plus meters is meters" begin
    @test Meters(1) + Meters(2) == Meters(3)
end

@testset "no pair of methods is tied" begin
    @test isempty(detect_ambiguities(@__MODULE__))
end
