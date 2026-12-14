function trapezoid(f, a, b, n)
    h = (b - a) / n
    x = range(a, b; length = n + 1)
    y = f.(x)
    return h * (sum(y) - (y[1] + y[end]) / 2)
end

println("∫ sin from 0 to π with 100 intervals: ", trapezoid(sin, 0, π, 100))
