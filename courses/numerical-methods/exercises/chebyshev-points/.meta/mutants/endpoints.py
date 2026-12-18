from math import cos, pi


def chebyshev_points(n, a, b):
    if n == 1:
        return [(a + b) / 2]
    middle, half = (a + b) / 2, (b - a) / 2
    return [middle + half * cos(i * pi / (n - 1)) for i in range(n)]
