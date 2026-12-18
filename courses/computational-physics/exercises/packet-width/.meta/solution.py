import numpy as np


def packet_width(x, psi):
    p = np.abs(psi) ** 2
    p = p / p.sum()
    mean = (x * p).sum()
    return float(np.sqrt(((x - mean) ** 2 * p).sum()))
