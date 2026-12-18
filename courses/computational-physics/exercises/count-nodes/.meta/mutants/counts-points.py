import numpy as np


def count_nodes(psi):
    return int(np.sum(psi < 0))
