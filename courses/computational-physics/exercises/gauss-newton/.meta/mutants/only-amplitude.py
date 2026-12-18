import numpy as np


def gauss_newton_step(t, y, a, k):
    e = np.exp(-k * t)
    r = y - a * e
    return a + np.sum(e * r) / np.sum(e * e), k
