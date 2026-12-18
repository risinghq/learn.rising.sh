import numpy as np


def vacf(vel, max_lag):
    n = len(vel)
    return np.array(
        [(vel[: n - k] * vel[k:]).sum(axis=2).sum(axis=0).mean() / n for k in range(max_lag + 1)]
    )
