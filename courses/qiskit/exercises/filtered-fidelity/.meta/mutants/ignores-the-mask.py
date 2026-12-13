import numpy as np


def fidelity(bits, mask):
    b = np.array(bits, dtype=bool)
    return float((b.all(axis=1) | (~b).all(axis=1)).mean())
