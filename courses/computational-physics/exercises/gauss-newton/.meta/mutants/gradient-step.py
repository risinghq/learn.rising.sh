import numpy as np


def gauss_newton_step(t, y, a, k):
    e = np.exp(-k * t)
    r = y - a * e
    J = np.column_stack([e, -a * t * e])
    d = J.T @ r
    return a + d[0], k + d[1]
