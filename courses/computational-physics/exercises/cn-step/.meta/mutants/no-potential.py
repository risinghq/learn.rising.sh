import numpy as np


def cn_step(psi, V, h, dt):
    V = np.asarray(V, dtype=float)
    n = len(V)
    off = np.full(n - 1, -0.5 / h**2)
    H = np.diag(np.full(n, 1 / h**2)) + np.diag(off, 1) + np.diag(off, -1)
    eye = np.eye(n)
    return np.linalg.solve(
        eye + 0.5j * dt * H, (eye - 0.5j * dt * H) @ np.asarray(psi, dtype=complex)
    )
