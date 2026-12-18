import numpy as np


def vacf(vel, max_lag):
    n = len(vel)
    c = np.array([(vel[: n - k] * vel[k:]).sum(axis=2).mean() for k in range(max_lag + 1)])
    return c / c[0]
