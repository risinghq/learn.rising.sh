import numpy as np


def packet_width(x, psi):
    p = np.abs(psi) ** 2
    mean = (x * p).sum() / p.sum()
    return float(np.sqrt(((x - mean) ** 2 * p).sum()))
