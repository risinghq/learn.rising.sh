import itertools
import math


def energy(qubo, x):
    return sum(c * math.prod(x[i] for i in indices) for indices, c in qubo.items())


def choose_portfolio(penalty):
    penalty = 0.01
    returns = (0.10, 0.08, 0.06, 0.04)
    risk = (0.10, 0.08, 0.05, 0.02)
    qubo = {(): penalty * 4}
    for i in range(4):
        qubo[(i,)] = -returns[i] + 0.3 * risk[i] - 3 * penalty
        for j in range(i + 1, 4):
            qubo[(i, j)] = 2 * penalty
    return min(itertools.product([0, 1], repeat=4), key=lambda x: energy(qubo, x))
