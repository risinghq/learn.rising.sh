import numpy as np


def temperature(v):
    return np.sqrt((v**2).sum(axis=1)).sum() / (3 * len(v))
