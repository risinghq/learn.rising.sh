import numpy as np


def wrap_position(x, L):
    return np.where(x >= L, x - L, x)
