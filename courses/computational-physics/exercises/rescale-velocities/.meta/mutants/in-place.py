import numpy as np


def rescale_velocities(v, T_target):
    T = (v**2).sum() / (3 * len(v))
    v *= np.sqrt(T_target / T)
    return v
