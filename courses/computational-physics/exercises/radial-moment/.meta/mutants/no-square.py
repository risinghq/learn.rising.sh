import numpy as np


def radial_moment(r, u, p):
    r = np.asarray(r, dtype=float)
    u = np.asarray(u, dtype=float)
    return float((r**p * u).sum() / u.sum())
