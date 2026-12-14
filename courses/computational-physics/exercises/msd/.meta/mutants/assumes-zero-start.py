import numpy as np


def mean_squared_displacement(paths):
    return (paths**2).mean(axis=0)


print(mean_squared_displacement(np.array([[0, 1, 2], [0, -1, 0]])))
