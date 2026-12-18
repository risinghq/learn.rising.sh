import numpy as np
from numba import njit


@njit
def counts(values, lo, hi, bins):
    result = np.zeros(bins, np.int64)
    for v in values:
        if lo <= v < hi:
            result[int((v - lo) / (hi - lo) * bins)] += 1
        elif v == hi:
            result[bins - 1] += 1
    return result


print(counts(np.array([0.1, 0.2, 0.7, 1.0, 1.5]), 0.0, 1.0, 2))
