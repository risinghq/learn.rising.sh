import numpy as np


def heat_step(u, k):
    out = u.copy()
    out[1:-1, 1:-1] = u[1:-1, 1:-1] + k * (
        u[2:, 1:-1] + u[:-2, 1:-1] + u[1:-1, 2:] + u[1:-1, :-2] - 4 * u[1:-1, 1:-1]
    )
    return out


u = np.zeros((5, 5))
u[2, 2] = 1.0
print(heat_step(u, 0.1))
