import numpy as np
from numba import njit


@njit
def escape_time(re, im, limit):
    # your code here
    return np.zeros((len(im), len(re)), np.int64)


print(escape_time(np.array([-2.0, 0.0, 1.0]), np.array([0.0]), 20))
