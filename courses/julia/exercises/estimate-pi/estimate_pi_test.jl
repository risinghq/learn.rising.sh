using Random

@testset "the estimate is close to π" begin
    @test estimate_pi(100_000, Xoshiro(7)) ≈ π atol = 0.03
end

@testset "one seed gives one answer" begin
    # Two generators often agree on one hit count, but not on five in a row.
    runs(rng) = [estimate_pi(1000, rng) for _ in 1:5]
    @test runs(Xoshiro(3)) == runs(Xoshiro(3))
end

@testset "another seed gives another answer" begin
    @test estimate_pi(1000, Xoshiro(3)) != estimate_pi(1000, Xoshiro(4))
end

@testset "more points tighten the estimate" begin
    errors(n) = [abs(estimate_pi(n, Xoshiro(s)) - π) for s in 1:40]
    @test sum(errors(100)) > 3 * sum(errors(10_000))
end
