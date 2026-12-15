function rk4_step(f, y, dt)
    k1 = f(y)
    k2 = f(y .+ dt / 2 .* k1)
    k3 = f(y .+ dt / 2 .* k2)
    k4 = f(y .+ dt .* k3)
    return y .+ dt / 6 .* (k1 .+ k2 .+ k3 .+ k4)
end
