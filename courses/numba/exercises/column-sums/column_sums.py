import numpy as np
from numba import njit


@njit
def column_sums(a):
    out = np.zeros(a.shape[1])
    for j in range(a.shape[1]):
        for i in range(a.shape[0]):
            out[j] += a[i, j]
    return out


print(column_sums(np.arange(6.0).reshape(2, 3)))
