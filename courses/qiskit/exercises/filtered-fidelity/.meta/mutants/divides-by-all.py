import numpy as np


def fidelity(bits, mask):
    b = np.array(bits, dtype=bool)
    ok = b.all(axis=1) | (~b).all(axis=1)
    return float((ok & np.array(mask, dtype=bool)).mean())
