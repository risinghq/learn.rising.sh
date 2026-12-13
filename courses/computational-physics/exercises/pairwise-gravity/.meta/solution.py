import numpy as np


def accelerations(positions, masses):
    d = positions[None, :, :] - positions[:, None, :]
    r3 = ((d**2).sum(axis=-1)) ** 1.5
    np.fill_diagonal(r3, np.inf)
    return (masses[None, :, None] * d / r3[:, :, None]).sum(axis=1)


print(accelerations(np.array([[0.0, 0.0], [2.0, 0.0]]), np.array([1.0, 1.0])))
