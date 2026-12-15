import numpy as np
from numba import njit


@njit
def final_positions(walkers, steps, seed):
    # your code here
    return np.zeros(walkers, np.int64)


print(final_positions(5, 10, 1))
