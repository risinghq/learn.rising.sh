import numpy as np


def fit_line(x, y):
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    dx = x - x.mean()
    m = np.sum(dx * (y - y.mean())) / np.sum(dx**2)
    b = y.mean() - m * x.mean()
    return m, b
