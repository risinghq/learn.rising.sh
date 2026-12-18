import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        if courant >= 0:
            u = u - courant * (u - np.roll(u, 1))
        else:
            u = u + abs(courant) * (np.roll(u, -1) - u)
    return u
