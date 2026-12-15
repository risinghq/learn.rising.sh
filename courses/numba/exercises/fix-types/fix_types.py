import numpy as np
from numba import njit


@njit
def rescale(values, lo, hi):
    low = values.min()
    high = values.max()
    if low == high:
        return lo
    return lo + (values - low) / (high - low) * (hi - lo)
