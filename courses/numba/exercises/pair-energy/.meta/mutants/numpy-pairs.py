import numpy as np


def energy(x):
    i, j = np.triu_indices(len(x), 1)
    return float(np.sum(1.0 / np.abs(x[i] - x[j])))


print(energy(np.array([0.0, 1.0, 3.0])))
