function simpson(f, a, b, n)
    iseven(n) || throw(ArgumentError("n must be even, got $n"))
    h = (b - a) / n
    y = f.(range(a, b; length = n + 1))
    return h / 3 * (y[1] + 2sum(y[2:2:end-1]) + 4sum(y[3:2:end-2]) + y[end])
end
