import numpy as np


def count_nodes(psi):
    s = np.sign(psi)
    s = s[s != 0]
    return int(np.sum((s[:-1] > 0) & (s[1:] < 0)))
