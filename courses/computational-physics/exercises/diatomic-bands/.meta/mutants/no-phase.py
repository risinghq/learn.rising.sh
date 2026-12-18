import numpy as np


def diatomic_bands(q, k, m1, m2):
    off = -2 * k / np.sqrt(m1 * m2)
    D = np.array([[2 * k / m1, off], [off, 2 * k / m2]])
    low, high = np.sqrt(np.abs(np.linalg.eigvalsh(D)))
    return float(low), float(high)
