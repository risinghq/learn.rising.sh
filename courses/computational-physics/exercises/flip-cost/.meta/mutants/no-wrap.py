def flip_cost(spins, i, J):
    return 2 * J * spins[i] * (spins[i - 1] + spins[i + 1])
