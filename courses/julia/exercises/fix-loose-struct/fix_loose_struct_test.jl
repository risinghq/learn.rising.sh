@testset "the energy of two particles" begin
    @test energy([Particle(0.0, 1.0), Particle(1.0, 2.0)]) ≈ 2.5
end

@testset "every field has a concrete type" begin
    p = Particle(0.0, 1.0)
    @test all(isconcretetype, fieldtypes(typeof(p)))
end

@testset "the compiler knows the type of the energy" begin
    @test (@inferred energy([Particle(0.0, 1.0), Particle(1.0, 2.0)])) ≈ 2.5
end

@testset "Float32 particles give a Float32 energy" begin
    @test (@inferred energy([Particle(1.0f0, 2.0f0)])) isa Float32
end

@testset "the energy allocates nothing" begin
    ps = [Particle(Float64(i), 1.0) for i in 1:1000]
    energy(ps)
    @test (@allocated energy(ps)) == 0
end
