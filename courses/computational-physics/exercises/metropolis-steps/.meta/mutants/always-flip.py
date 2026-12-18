def metropolis_steps(spins, kT, trials):
    spins = spins[:]
    for i, u in trials:
        spins[i] = -spins[i]
    return spins
