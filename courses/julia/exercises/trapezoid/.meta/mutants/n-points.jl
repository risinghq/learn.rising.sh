function trapezoid(f, a, b, n)
    h = (b - a) / n
    x = range(a, b; length = n)
    y = f.(x)
    return h * (sum(y) - (y[1] + y[end]) / 2)
end
