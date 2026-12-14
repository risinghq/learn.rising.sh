function sumsq(xs)
    total = 0
    for x in xs
        total += x^2
    end
    return total
end

println("sumsq([0.5, 1.5]) = ", sumsq([0.5, 1.5]))
