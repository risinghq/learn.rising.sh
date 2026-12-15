import numpy as np
from numba import njit


@njit
def rescale(values, lo, hi):
    low = values.min()
    high = values.max()
    if low == high:
        return np.full(len(values), lo)
    return (values - low) / (high - low) * hi


print(rescale(np.array([2.0, 4.0, 6.0]), 0.0, 1.0))
