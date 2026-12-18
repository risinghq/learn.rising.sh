import numpy as np


def hamiltonian_matrix(V, h):
    V = np.asarray(V, dtype=float)
    off = -0.5 / h**2 * np.ones(len(V) - 1)
    return np.diag(1 / h**2 + V) + np.diag(2 * off, 1) + np.diag(2 * off, -1)
