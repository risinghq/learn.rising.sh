import numpy as np


def virial_sum(pos, L, rc):
    n = len(pos)
    total = 0.0
    for i in range(n - 1):
        for j in range(i + 1, n):
            d = pos[i] - pos[j]
            r2 = d @ d
            if r2 >= rc * rc:
                continue
            inv6 = r2**-3
            total += 24 * (2 * inv6 * inv6 - inv6)
    return total
