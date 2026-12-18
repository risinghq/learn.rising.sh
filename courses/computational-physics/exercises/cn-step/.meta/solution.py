import numpy as np


def cn_step(psi, V, h, dt):
    V = np.asarray(V, dtype=float)
    n = len(V)
    off = np.full(n - 1, -0.5 / h**2)
    H = np.diag(1 / h**2 + V) + np.diag(off, 1) + np.diag(off, -1)
    eye = np.eye(n)
    left = eye + 0.5j * dt * H
    right = eye - 0.5j * dt * H
    return np.linalg.solve(left, right @ np.asarray(psi, dtype=complex))
