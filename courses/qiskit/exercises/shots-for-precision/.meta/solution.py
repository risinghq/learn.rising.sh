import math


def shots_for_precision(values, precision):
    return max(1, max(math.ceil((1 - v**2) / precision**2) for v in values))


print(shots_for_precision([0.973, 0.014], 0.015625))
print(shots_for_precision([0.973], 0.015625))
