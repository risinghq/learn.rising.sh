import math


def renormalise(a, b, d0):
    d = math.dist(a, b)
    if d <= d0:
        return list(b), 0.0
    scale = d0 / d
    return [p + (q - p) * scale for p, q in zip(a, b)], math.log(d / d0)
