import math


def shots_for_precision(values, precision):
    return max(1, max(math.ceil((1 - v**2) / precision) for v in values))
