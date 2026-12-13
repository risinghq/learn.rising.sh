import numpy as np


def to_clifford(params):
    return np.rint(np.mod(params, 2 * np.pi) / (np.pi / 2)) * (np.pi / 2)
