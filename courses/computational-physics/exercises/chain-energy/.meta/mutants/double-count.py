def chain_energy(spins, J):
    n = len(spins)
    return -J * sum(spins[i] * (spins[(i + 1) % n] + spins[i - 1]) for i in range(n))
