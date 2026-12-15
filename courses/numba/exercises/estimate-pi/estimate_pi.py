import numpy as np
from numba import njit


@njit
def estimate_pi(n, seed):
    # your code here
    return 0.0


print(estimate_pi(1_000_000, 1))
