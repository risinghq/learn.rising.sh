import numpy as np


def packet_width(x, psi):
    p = np.abs(psi) ** 2
    p = p / p.sum()
    return float(np.sqrt((x**2 * p).sum()))
