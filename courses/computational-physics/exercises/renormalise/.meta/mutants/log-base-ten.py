import math


def renormalise(a, b, d0):
    d = math.dist(a, b)
    scale = d0 / d
    return [p + (q - p) * scale for p, q in zip(a, b)], math.log10(d / d0)
