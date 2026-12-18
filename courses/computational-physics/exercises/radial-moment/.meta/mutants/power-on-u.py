import numpy as np


def radial_moment(r, u, p):
    r = np.asarray(r, dtype=float)
    u = np.asarray(u, dtype=float)
    return float((r * u ** (2 * p)).sum() / (u**2).sum())
