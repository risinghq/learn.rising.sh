import numpy as np


def accelerations(positions, masses):
    # your code here
    return np.zeros_like(positions)


print(accelerations(np.array([[0.0, 0.0], [2.0, 0.0]]), np.array([1.0, 1.0])))
