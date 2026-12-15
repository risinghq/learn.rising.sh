def trapezoid(f, a, b, n):
    h = (b - a) / (n + 1)
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)
