import math


def shots_for_precision(values, precision):
    """Return the fewest shots that give every value a standard error of at most precision."""
    # TODO: the largest ceil((1 - v^2) / precision^2) over the values, and at least 1
    return 0


print(shots_for_precision([0.973, 0.014], 0.015625))
print(shots_for_precision([0.973], 0.015625))
