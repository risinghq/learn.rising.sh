@testset "the history keeps every state" begin
    states = trajectory(y -> y .+ 1, [0.0], 3)
    @test states == [[0.0], [1.0], [2.0], [3.0]]
end

@testset "the start vector stays as given" begin
    y0 = [1.0, 2.0]
    trajectory(y -> y .* 2, y0, 4)
    @test y0 == [1.0, 2.0]
end

@testset "zero steps return only the start" begin
    @test trajectory(y -> y .+ 1, [5.0], 0) == [[5.0]]
end

@testset "the first state is a copy" begin
    y0 = [1.0]
    states = trajectory(y -> y .+ 1, y0, 2)
    y0[1] = 99.0
    @test states[1] == [1.0]
end
