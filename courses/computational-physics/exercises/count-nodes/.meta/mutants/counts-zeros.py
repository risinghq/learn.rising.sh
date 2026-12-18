import numpy as np


def count_nodes(psi):
    s = np.sign(psi)
    return int(np.sum(s[:-1] * s[1:] <= 0))
