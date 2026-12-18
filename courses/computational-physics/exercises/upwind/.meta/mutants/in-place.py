import numpy as np


def upwind(u, courant, steps):
    u = np.array(u, dtype=float)
    for _ in range(steps):
        if courant >= 0:
            for i in range(len(u)):
                u[i] = u[i] - courant * (u[i] - u[i - 1])
        else:
            for i in range(len(u)):
                u[i] = u[i] + abs(courant) * (u[(i + 1) % len(u)] - u[i])
    return u
