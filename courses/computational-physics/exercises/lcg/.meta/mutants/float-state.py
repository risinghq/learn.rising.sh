import numpy as np


def lcg(seed, a, c, m, n):
    out = np.empty(n)
    x = float(seed)
    for i in range(n):
        x = (a * x + c) % m
        out[i] = x / m
    return out
