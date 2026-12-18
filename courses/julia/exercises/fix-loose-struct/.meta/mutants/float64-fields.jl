struct Particle
    x::Float64
    v::Float64
end

energy(ps) = sum(p -> p.v^2 / 2, ps)

ps = [Particle(0.0, 1.0), Particle(1.0, 2.0)]
println("energy = ", energy(ps))
