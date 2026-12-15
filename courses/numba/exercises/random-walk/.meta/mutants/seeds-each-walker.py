import numpy as np
from numba import njit


@njit
def final_positions(walkers, steps, seed):
    out = np.zeros(walkers, np.int64)
    for w in range(walkers):
        np.random.seed(seed)
        position = 0
        for _ in range(steps):
            if np.random.random() < 0.5:
                position += 1
            else:
                position -= 1
        out[w] = position
    return out


print(final_positions(5, 10, 1))
