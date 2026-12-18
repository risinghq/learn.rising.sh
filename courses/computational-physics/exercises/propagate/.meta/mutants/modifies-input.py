import numpy as np


def propagate(f, x, sigma, h=1e-6):
    sigma = np.broadcast_to(sigma, x.shape)
    total = 0.0
    for i in range(len(x)):
        x[i] += h
        up = f(x)
        x[i] -= 2 * h
        down = f(x)
        total += (((up - down) / (2 * h)) * sigma[i]) ** 2
    return float(np.sqrt(total))
