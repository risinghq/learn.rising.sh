import math


def shots_for_precision(values, precision):
    return max(1, min(math.ceil((1 - v**2) / precision**2) for v in values))
