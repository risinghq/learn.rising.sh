import numpy as np
from numba import njit


@njit
def final_positions(walkers, steps, seed):
    np.random.seed(seed)
    out = np.zeros(walkers, np.int64)
    for w in range(walkers):
        position = 0
        for _ in range(steps):
            if np.random.random() < 0.6:
                position += 1
            else:
                position -= 1
        out[w] = position
    return out


print(final_positions(5, 10, 1))
