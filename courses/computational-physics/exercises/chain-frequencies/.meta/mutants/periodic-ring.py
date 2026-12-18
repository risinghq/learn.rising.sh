import numpy as np


def chain_frequencies(n, k, m):
    K = (2 * k * np.eye(n) - k * np.eye(n, k=1) - k * np.eye(n, k=-1)) / m
    K[0, -1] = K[-1, 0] = -k / m
    return np.sqrt(np.abs(np.linalg.eigvalsh(K)))
