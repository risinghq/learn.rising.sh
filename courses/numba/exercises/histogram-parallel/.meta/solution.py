import numpy as np
from numba import get_num_threads, njit, prange


@njit(parallel=True)
def counts(values, lo, hi, bins):
    chunks = get_num_threads()
    size = (len(values) + chunks - 1) // chunks
    partial = np.zeros((chunks, bins), np.int64)
    for c in prange(chunks):
        local = np.zeros(bins, np.int64)
        for i in range(c * size, min((c + 1) * size, len(values))):
            v = values[i]
            if lo <= v < hi:
                local[int((v - lo) / (hi - lo) * bins)] += 1
            elif v == hi:
                local[bins - 1] += 1
        partial[c] = local
    return partial.sum(axis=0)


print(counts(np.array([0.1, 0.2, 0.7, 1.0, 1.5]), 0.0, 1.0, 2))
