import numpy as np


def chain_frequencies(n, k, m):
    K = (2 * k * np.eye(n) - k * np.eye(n, k=1) - k * np.eye(n, k=-1)) / m
    return np.sqrt(np.linalg.eigvalsh(K))
