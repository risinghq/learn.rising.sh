import numpy as np


def energy(positions, velocities, masses):
    kinetic = 0.5 * (velocities**2).sum()
    i, j = np.triu_indices(len(masses), 1)
    r = np.linalg.norm(positions[i] - positions[j], axis=1)
    return float(kinetic - (masses[i] * masses[j] / r).sum())
