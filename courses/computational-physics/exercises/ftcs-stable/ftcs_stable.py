from math import cos, pi


def amplification(eta, kdx):
    return 1 + 2 * eta * (cos(kdx) - 1)


def is_stable(eta):
    return False
