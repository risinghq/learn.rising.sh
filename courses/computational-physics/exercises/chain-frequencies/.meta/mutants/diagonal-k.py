import numpy as np


def chain_frequencies(n, k, m):
    K = (k * np.eye(n) - k * np.eye(n, k=1) - k * np.eye(n, k=-1)) / m
    return np.sqrt(np.abs(np.linalg.eigvalsh(K)))
