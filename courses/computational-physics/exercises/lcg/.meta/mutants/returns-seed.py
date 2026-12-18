import numpy as np


def lcg(seed, a, c, m, n):
    out = np.empty(n)
    x = seed
    for i in range(n):
        out[i] = x / m
        x = (a * x + c) % m
    return out
