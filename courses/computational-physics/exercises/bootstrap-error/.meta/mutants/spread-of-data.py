import numpy as np


def bootstrap_error(data, stat, n_boot=1000, seed=0):
    return float(np.std(data))
