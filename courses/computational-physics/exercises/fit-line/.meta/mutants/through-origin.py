import numpy as np


def fit_line(x, y):
    m = np.sum(x * y) / np.sum(x**2)
    return m, 0.0
