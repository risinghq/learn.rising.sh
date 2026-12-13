import numpy as np


def edge_mask(meas, meas_ps, edges):
    meas, meas_ps = np.array(meas, dtype=bool), np.array(meas_ps, dtype=bool)
    return (meas != meas_ps).all(axis=1)
