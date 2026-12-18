def flip_cost(spins, i, J):
    n = len(spins)
    return J * spins[i] * (spins[i - 1] + spins[(i + 1) % n])
