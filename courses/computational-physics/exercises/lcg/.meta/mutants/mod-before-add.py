import numpy as np


def lcg(seed, a, c, m, n):
    out = np.empty(n)
    x = seed
    for i in range(n):
        x = (a * x) % m + c
        out[i] = x / m
    return out
