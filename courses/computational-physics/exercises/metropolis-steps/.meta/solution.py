from math import exp


def metropolis_steps(spins, kT, trials):
    spins = spins[:]
    n = len(spins)
    for i, u in trials:
        cost = 2 * spins[i] * (spins[i - 1] + spins[(i + 1) % n])
        if cost <= 0 or u < exp(-cost / kT):
            spins[i] = -spins[i]
    return spins
