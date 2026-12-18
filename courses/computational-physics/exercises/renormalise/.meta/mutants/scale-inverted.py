import math


def renormalise(a, b, d0):
    d = math.dist(a, b)
    scale = d / d0
    return [p + (q - p) * scale for p, q in zip(a, b)], math.log(d / d0)
