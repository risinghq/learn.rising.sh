import numpy as np


def box_muller(u1, u2):
    r = np.sqrt(-2 * np.log(u2))
    theta = 2 * np.pi * u1
    return np.concatenate([r * np.cos(theta), r * np.sin(theta)])
