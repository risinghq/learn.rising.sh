import numpy as np
from numba import njit


@njit
def rescale(values, lo, hi):
    low = values.min()
    high = values.max()
    if low == high:
        return np.zeros(len(values))
    return lo + (values - low) / (high - low) * (hi - lo)


print(rescale(np.array([2.0, 4.0, 6.0]), 0.0, 1.0))
