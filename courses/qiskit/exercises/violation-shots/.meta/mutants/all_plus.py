import math


def violation_shots(correlators, sigmas):
    zz, zx, xz, xx = correlators
    margin = abs(zz + zx + xz + xx) - 2
    if margin <= 0:
        return None
    variance = sum(1 - value**2 for value in correlators)
    return 4 * math.ceil(sigmas**2 * variance / margin**2)
