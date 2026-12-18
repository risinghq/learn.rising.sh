from math import cos, pi


def chebyshev_points(n, a, b):
    middle, half = (a + b) / 2, (b - a) / 2
    return [middle + half * cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
