import math


def renormalise(a, b, d0):
    d = math.dist(a, b)
    scale = d0 / d
    return [q * scale for q in b], math.log(d / d0)
