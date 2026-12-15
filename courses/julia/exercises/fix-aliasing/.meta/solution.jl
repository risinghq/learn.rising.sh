function trajectory(step, y0, n)
    y = copy(y0)
    states = [y]
    for _ in 1:n
        y = step(y)
        push!(states, y)
    end
    return states
end

history = trajectory(y -> y .+ 1, [0.0], 3)
println("states: ", history)
