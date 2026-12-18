function simpson(f, a, b, n)
    iseven(n) || throw(ArgumentError("n must be even, got $n"))
    h = (b - a) / n
    y = f.(range(a, b; length = n + 1))
    return h * (sum(y) - (y[1] + y[end]) / 2)
end
