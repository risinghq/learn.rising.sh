from math import sqrt


def integral_with_error(f, a, b, uniforms):
    values = [f(a + (b - a) * u) for u in uniforms]
    n = len(values)
    mean = sum(values) / n
    variance = sum((v - mean) ** 2 for v in values) / (n - 1)
    return (b - a) * mean, (b - a) * sqrt(variance) / n
