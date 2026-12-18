import numpy as np
from numba import njit


@njit
def heat_step(u, k):
    # your code here
    return u.copy()


u = np.zeros((5, 5))
u[2, 2] = 1.0
print(heat_step(u, 0.1))
