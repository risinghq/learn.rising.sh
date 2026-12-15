def simpson(f, a, b, n):
    if n % 2:
        raise ValueError("n must be even")
    h = (b - a) / n
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)
