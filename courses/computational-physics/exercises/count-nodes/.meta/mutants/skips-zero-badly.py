import numpy as np


def count_nodes(psi):
    return int(np.sum(psi[:-1] * psi[1:] < 0))
