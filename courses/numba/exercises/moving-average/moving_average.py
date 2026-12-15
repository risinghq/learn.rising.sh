import numpy as np
from numba import njit


@njit
def moving_average(x, w):
    out = np.empty(len(x) - w + 1)
    for i in range(len(out)):
        total = 0.0
        for j in range(w):
            total += x[i + j]
        out[i] = total / w
    return out


print(moving_average(np.array([1.0, 2.0, 6.0, 3.0]), 2))
