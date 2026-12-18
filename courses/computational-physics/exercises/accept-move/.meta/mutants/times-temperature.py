from math import exp


def accept_move(delta_e, kT, u):
    if delta_e <= 0:
        return True
    return u < exp(-delta_e * kT)
