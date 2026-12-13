import numpy as np


def energy(positions, velocities, masses):
    kinetic = 0.5 * (masses * (velocities**2).sum(axis=1)).sum()
    i, j = np.where(~np.eye(len(masses), dtype=bool))
    r = np.linalg.norm(positions[i] - positions[j], axis=1)
    return float(kinetic - (masses[i] * masses[j] / r).sum())
