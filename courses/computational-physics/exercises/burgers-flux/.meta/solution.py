import numpy as np


def burgers_flux(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        f = 0.5 * u**2
        u = u - r * (f - np.roll(f, 1))
    return u
