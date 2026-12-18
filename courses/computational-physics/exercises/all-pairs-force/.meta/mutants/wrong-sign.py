import numpy as np


def all_pairs_force(pos, L, rc):
    n = len(pos)
    force = np.zeros_like(pos)
    for i in range(n - 1):
        for j in range(i + 1, n):
            d = pos[i] - pos[j]
            d -= L * np.round(d / L)
            r2 = d @ d
            if r2 >= rc * rc:
                continue
            r = np.sqrt(r2)
            f = -24 * (2 * r**-13 - r**-7) * d / r
            force[i] += f
            force[j] -= f
    return force
