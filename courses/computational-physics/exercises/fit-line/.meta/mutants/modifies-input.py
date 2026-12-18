import numpy as np


def fit_line(x, y):
    x -= x.mean()
    m = np.sum(x * (y - y.mean())) / np.sum(x**2)
    return m, y.mean()
