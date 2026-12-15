function trajectory(step, y0, n)
    y = copy(y0)
    states = [y]
    for _ in 1:n
        y .= step(y)
        push!(states, y)
    end
    return states
end
