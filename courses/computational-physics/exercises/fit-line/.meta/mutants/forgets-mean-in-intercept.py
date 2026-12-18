import numpy as np


def fit_line(x, y):
    dx = x - x.mean()
    m = np.sum(dx * (y - y.mean())) / np.sum(dx**2)
    return m, y.mean()
