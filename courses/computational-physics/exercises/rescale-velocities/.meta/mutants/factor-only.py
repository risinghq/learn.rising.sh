import numpy as np


def rescale_velocities(v, T_target):
    return v * np.sqrt(T_target)
