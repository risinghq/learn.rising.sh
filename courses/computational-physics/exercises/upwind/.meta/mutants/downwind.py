import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        u = u - courant * (np.roll(u, -1) - u)
    return u
