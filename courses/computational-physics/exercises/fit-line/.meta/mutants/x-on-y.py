import numpy as np


def fit_line(x, y):
    dy = y - y.mean()
    m = np.sum(dy**2) / np.sum(dy * (x - x.mean()))
    return m, y.mean() - m * x.mean()
