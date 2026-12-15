import numpy as np
from numba import njit


@njit
def estimate_pi(n, seed):
    np.random.seed(seed)
    inside = 0
    for _ in range(n):
        x = np.random.random()
        y = np.random.random()
        if x * x + y * y < 1.0:
            inside += 1
    return 4.0 * inside / n


print(estimate_pi(1_000_000, 1))
