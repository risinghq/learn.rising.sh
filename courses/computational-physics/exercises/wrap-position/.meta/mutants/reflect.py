import numpy as np


def wrap_position(x, L):
    return np.where(x > L, 2 * L - x, np.where(x < 0, -x, x))
