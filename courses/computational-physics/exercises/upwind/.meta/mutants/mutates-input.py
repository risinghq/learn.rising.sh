import numpy as np


def upwind(u, courant, steps):
    u = np.asarray(u, dtype=float)
    for _ in range(steps):
        if courant >= 0:
            u -= courant * (u - np.roll(u, 1))
        else:
            u += abs(courant) * (np.roll(u, -1) - u)
    return u
