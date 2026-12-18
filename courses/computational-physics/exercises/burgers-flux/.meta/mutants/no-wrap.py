import numpy as np


def burgers_flux(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        f = 0.5 * u**2
        d = np.zeros_like(f)
        d[1:] = f[1:] - f[:-1]
        u = u - r * d
    return u
