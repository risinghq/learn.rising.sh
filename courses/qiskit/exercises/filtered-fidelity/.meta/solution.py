import numpy as np


def fidelity(bits, mask):
    kept = np.array(bits, dtype=bool)[np.array(mask, dtype=bool)]
    if len(kept) == 0:
        return 0.0
    return float((kept.all(axis=1) | (~kept).all(axis=1)).mean())
