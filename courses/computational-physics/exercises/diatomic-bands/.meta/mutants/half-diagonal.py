import numpy as np


def diatomic_bands(q, k, m1, m2):
    off = -k * (1 + np.exp(-1j * q)) / np.sqrt(m1 * m2)
    D = np.array([[k / m1, off], [np.conj(off), k / m2]])
    low, high = np.sqrt(np.abs(np.linalg.eigvalsh(D)))
    return float(low), float(high)
