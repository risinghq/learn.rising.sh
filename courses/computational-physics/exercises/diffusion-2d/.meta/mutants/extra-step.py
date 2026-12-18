import numpy as np


def diffusion_2d(u, r, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps + 1):
        u = u + r * (
            np.roll(u, 1, 0) + np.roll(u, -1, 0) + np.roll(u, 1, 1) + np.roll(u, -1, 1) - 4 * u
        )
    return u
