import numpy as np


def gauss_newton_step(t, y, a, k):
    t = np.asarray(t, dtype=float)
    e = np.exp(-k * t)
    r = np.asarray(y, dtype=float) - a * e
    J = np.column_stack([e, -a * t * e])
    d = np.linalg.solve(J.T @ J, J.T @ r)
    return a + d[0], k + d[1]
