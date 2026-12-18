import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        u = (
            u
            - courant / 2 * (np.roll(u, -1) - np.roll(u, 1))
            + courant**2 / 2 * (np.roll(u, -1) - 2 * u + np.roll(u, 1))
        )
    return u
