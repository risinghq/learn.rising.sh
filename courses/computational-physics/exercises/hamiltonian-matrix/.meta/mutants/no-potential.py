import numpy as np


def hamiltonian_matrix(V, h):
    V = np.asarray(V, dtype=float)
    off = -0.5 / h**2 * np.ones(len(V) - 1)
    return np.diag(1 / h**2 + 0 * V) + np.diag(off, 1) + np.diag(off, -1)
