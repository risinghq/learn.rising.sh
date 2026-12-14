import numpy as np
from numba import njit


@njit
def energy(x):
    total = 0.0
    for i in range(len(x)):
        for j in range(len(x)):
            if i != j:
                total += 1.0 / abs(x[i] - x[j])
    return total


print(energy(np.array([0.0, 1.0, 3.0])))
