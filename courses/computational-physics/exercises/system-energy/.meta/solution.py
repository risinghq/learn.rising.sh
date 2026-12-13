import numpy as np


def energy(positions, velocities, masses):
    kinetic = 0.5 * (masses * (velocities**2).sum(axis=1)).sum()
    i, j = np.triu_indices(len(masses), 1)
    r = np.linalg.norm(positions[i] - positions[j], axis=1)
    return float(kinetic - (masses[i] * masses[j] / r).sum())


print(energy(np.array([[0.0, 0.0], [2.0, 0.0]]), np.zeros((2, 2)), np.array([1.0, 1.0])))
