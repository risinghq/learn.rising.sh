from math import cos, pi


def chebyshev_points(n, a, b):
    middle = (a + b) / 2
    return [middle + (b - a) * cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
