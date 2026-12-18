import numpy as np


def path_msd(path, max_lag):
    out = [0.0]
    for k in range(1, max_lag + 1):
        out.append(((path[k:] - path[:-k]) ** 2).sum(axis=2).sum(axis=1).mean())
    return np.array(out)
