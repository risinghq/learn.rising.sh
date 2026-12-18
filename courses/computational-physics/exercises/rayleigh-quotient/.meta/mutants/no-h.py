import numpy as np


def rayleigh_quotient(psi, V, h):
    psi = np.asarray(psi, dtype=float)
    V = np.asarray(V, dtype=float)
    padded = np.concatenate(([0.0], psi, [0.0]))
    second = (padded[2:] - 2 * padded[1:-1] + padded[:-2]) / h**2
    return float((psi * (-0.5 * second * h**2 + V * psi)).sum() / (psi * psi).sum())
