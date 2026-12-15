function rk4_step(f, y, dt)
    k1 = f(y)
    k2 = f(y .+ dt / 2 .* k1)
    k3 = f(y .+ dt / 2 .* k2)
    k4 = f(y .+ dt .* k3)
    return y .+ dt / 6 .* (k1 .+ 2 .* k2 .+ 2 .* k3 .+ k4)
end

println("y' = y after one step: ", rk4_step(y -> y, 1.0, 0.1))
