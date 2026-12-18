import numpy as np


def burgers_flux(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        u = u - r * u * (u - np.roll(u, 1))
    return u
