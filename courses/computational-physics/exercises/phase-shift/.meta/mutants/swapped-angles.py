import math


def phase_shift(k, r1, u1, r2, u2):
    ratio = u1 / u2
    a = k * r1
    b = k * r2
    return math.atan((ratio * math.sin(a) - math.sin(b)) / (math.cos(b) - ratio * math.cos(a)))
