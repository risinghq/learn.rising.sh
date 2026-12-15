function rk4_step(f, y, dt)
    k1 = f(y)
    k2 = f(y .+ dt / 2 .* k1)
    return y .+ dt .* k2
end
