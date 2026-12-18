import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        u = u - np.sign(courant) * (u - np.roll(u, int(np.sign(courant))))
    return u
