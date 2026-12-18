from math import cos, pi


def amplification(eta, kdx):
    return 1 + 2 * eta * (cos(kdx) - 1)


def is_stable(eta):
    for j in range(181):
        if abs(amplification(eta, pi * j / 180)) > 1 + 1e-12:
            return False
    return True
