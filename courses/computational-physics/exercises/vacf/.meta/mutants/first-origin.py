import numpy as np


def vacf(vel, max_lag):
    return np.array([(vel[0] * vel[k]).sum(axis=1).mean() for k in range(max_lag + 1)])
