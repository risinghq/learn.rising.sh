import numpy as np


def accelerations(positions, masses):
    d = positions[None, :, :] - positions[:, None, :]
    r2 = (d**2).sum(axis=-1)
    np.fill_diagonal(r2, np.inf)
    return (masses[None, :, None] * d / r2[:, :, None]).sum(axis=1)
