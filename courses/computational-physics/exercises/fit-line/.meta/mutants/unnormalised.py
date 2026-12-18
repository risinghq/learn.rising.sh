import numpy as np


def fit_line(x, y):
    dx = x - x.mean()
    m = np.sum(dx * (y - y.mean())) / len(x)
    return m, y.mean() - m * x.mean()
