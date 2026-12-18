import numpy as np
from numba import njit, prange


@njit(parallel=True)
def escape_time(re, im, limit):
    result = np.empty((len(im), len(re)), np.int64)
    for row in prange(len(im)):
        for col in range(len(re)):
            c = complex(re[col], im[row])
            z = 0j
            count = limit
            for n in range(1, limit + 1):
                z = z * z + c
                if abs(z) > 2.0:
                    count = n
                    break
            result[row, col] = count
    return result


print(escape_time(np.array([-2.0, 0.0, 1.0]), np.array([0.0]), 20))
