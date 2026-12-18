from math import exp


def swap_accept(kT_a, kT_b, energy_a, energy_b, u):
    x = -energy_b / kT_a + energy_b / kT_b
    return x >= 0 or u < exp(x)
