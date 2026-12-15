import numpy as np
from numba import njit


@njit
def count_inside(n):
    inside = 0
    for _ in range(n):
        x = np.random.random()
        y = np.random.random()
        if x * x + y * y < 1.0:
            inside += 1
    return inside


def estimate_pi(n, seed):
    np.random.seed(seed)
    return 4.0 * count_inside(n) / n


print(estimate_pi(1_000_000, 1))
