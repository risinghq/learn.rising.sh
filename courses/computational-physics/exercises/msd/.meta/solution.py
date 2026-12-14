import numpy as np


def mean_squared_displacement(paths):
    shift = paths - paths[:, :1]
    return (shift**2).mean(axis=0)


print(mean_squared_displacement(np.array([[0, 1, 2], [0, -1, 0]])))
