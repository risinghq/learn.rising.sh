import numpy as np


def diffusion_2d(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        p = np.pad(u, 1)
        u = u + r * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] - 4 * u)
    return u
