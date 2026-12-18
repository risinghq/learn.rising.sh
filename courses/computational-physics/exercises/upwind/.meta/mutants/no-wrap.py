import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        v = np.zeros_like(u)
        v[1:] = u[:-1]
        u = u - courant * (u - v)
    return u
