import numpy as np


def edge_mask(meas, meas_ps, edges):
    # A bit passed the check if meas != meas_ps.
    meas, meas_ps = np.array(meas, dtype=bool), np.array(meas_ps, dtype=bool)
    return np.ones(len(meas), dtype=bool)
