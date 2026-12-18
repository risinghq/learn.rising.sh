import numpy as np


def gauss_newton_step(t, y, a, k):
    e = np.exp(-k * t)
    r = a * e - y
    J = np.column_stack([e, -a * t * e])
    d = np.linalg.solve(J.T @ J, J.T @ r)
    return a + d[0], k + d[1]
