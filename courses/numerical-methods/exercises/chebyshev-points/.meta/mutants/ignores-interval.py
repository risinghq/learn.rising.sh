from math import cos, pi


def chebyshev_points(n, a, b):
    return [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
