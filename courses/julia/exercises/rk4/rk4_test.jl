@testset "a scalar step follows the Taylor series to fourth order" begin
    taylor = 1 + 0.1 + 0.1^2 / 2 + 0.1^3 / 6 + 0.1^4 / 24
    @test rk4_step(y -> y, 1.0, 0.1) ≈ taylor
end

@testset "a vector step" begin
    oscillator(y) = [y[2], -y[1]]
    y = rk4_step(oscillator, [1.0, 0.0], 0.1)
    @test y ≈ [cos(0.1), -sin(0.1)] atol = 1e-6
end

@testset "the input stays as it was" begin
    y = [1.0, 0.0]
    rk4_step(y -> [y[2], -y[1]], y, 0.1)
    @test y == [1.0, 0.0]
end

@testset "ten steps of 0.1 reach e within 1e-5" begin
    y = 1.0
    for _ in 1:10
        y = rk4_step(y -> y, y, 0.1)
    end
    @test abs(y - exp(1)) < 1e-5
end

@testset "halving the step cuts the error sixteen times" begin
    run(dt) = (y = 1.0; for _ in 1:round(Int, 1 / dt)
        y = rk4_step(y -> y, y, dt)
    end; abs(y - exp(1)))
    @test 14 < run(0.1) / run(0.05) < 18
end
