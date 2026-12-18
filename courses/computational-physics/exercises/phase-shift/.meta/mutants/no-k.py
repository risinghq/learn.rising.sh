import math


def phase_shift(k, r1, u1, r2, u2):
    ratio = u1 / u2
    a = k * r1
    b = k * r2
    a = r1
    b = r2
    return math.atan((ratio * math.sin(b) - math.sin(a)) / (math.cos(a) - ratio * math.cos(b)))
