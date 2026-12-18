import numpy as np


def wrap_position(x, L):
    return np.clip(x, 0, L)
