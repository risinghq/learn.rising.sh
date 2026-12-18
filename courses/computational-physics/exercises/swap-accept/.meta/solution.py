from math import exp


def swap_accept(kT_a, kT_b, energy_a, energy_b, u):
    x = (1 / kT_a - 1 / kT_b) * (energy_a - energy_b)
    return x >= 0 or u < exp(x)
