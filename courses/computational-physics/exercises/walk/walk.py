import numpy as np


def walk(steps, walkers, seed):
    # your code here
    return np.zeros((walkers, steps + 1), dtype=int)


print(walk(5, 2, 0))
