import numpy as np


def diffusion_2d(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        d = np.roll(np.roll(u, 1, 0), 1, 1) + np.roll(np.roll(u, -1, 0), -1, 1)
        d = d + np.roll(np.roll(u, 1, 0), -1, 1) + np.roll(np.roll(u, -1, 0), 1, 1)
        u = u + r * (d - 4 * u)
    return u
