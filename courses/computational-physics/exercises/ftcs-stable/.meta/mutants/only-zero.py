from math import cos, pi


def amplification(eta, kdx):
    return 1 + 2 * eta * (cos(kdx) - 1)


def is_stable(eta):
    return abs(amplification(eta, 0.0)) <= 1 + 1e-12
