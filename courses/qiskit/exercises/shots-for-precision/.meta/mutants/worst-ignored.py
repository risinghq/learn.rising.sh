import math


def shots_for_precision(values, precision):
    return max(1, math.ceil((1 - values[0] ** 2) / precision**2))
