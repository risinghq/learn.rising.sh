import numpy as np
from numba import njit


@njit
def counts(values, lo, hi, bins):
    # your code here
    return np.zeros(bins, np.int64)


print(counts(np.array([0.1, 0.2, 0.7, 1.0, 1.5]), 0.0, 1.0, 2))
