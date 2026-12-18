import numpy as np


def propagate(f, x, sigma, h=1e-6):
    x = np.asarray(x, dtype=float)
    sigma = np.broadcast_to(sigma, x.shape)
    total = 0.0
    for i in range(len(x)):
        up = x.copy()
        down = x.copy()
        up[i] += h
        down[i] -= h
        total += ((f(up) - f(down)) / (2 * h)) ** 2 * sigma[i]
    return float(np.sqrt(total))
