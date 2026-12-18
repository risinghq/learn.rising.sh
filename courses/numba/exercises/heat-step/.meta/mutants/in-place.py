import numpy as np
from numba import njit


@njit
def heat_step(u, k):
    out = u.copy()
    for i in range(1, u.shape[0] - 1):
        for j in range(1, u.shape[1] - 1):
            out[i, j] = out[i, j] + k * (
                out[i + 1, j] + out[i - 1, j] + out[i, j + 1] + out[i, j - 1] - 4 * out[i, j]
            )
    return out


u = np.zeros((5, 5))
u[2, 2] = 1.0
print(heat_step(u, 0.1))
