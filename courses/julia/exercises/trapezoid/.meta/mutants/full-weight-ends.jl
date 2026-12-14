function trapezoid(f, a, b, n)
    h = (b - a) / n
    x = range(a, b; length = n + 1)
    return h * sum(f.(x))
end
