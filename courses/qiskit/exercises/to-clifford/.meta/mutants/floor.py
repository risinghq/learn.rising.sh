import numpy as np


def to_clifford(params):
    return np.floor(np.asarray(params) / (np.pi / 2)) * (np.pi / 2)
