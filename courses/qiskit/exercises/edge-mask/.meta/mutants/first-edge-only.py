import numpy as np


def edge_mask(meas, meas_ps, edges):
    meas, meas_ps = np.array(meas, dtype=bool), np.array(meas_ps, dtype=bool)
    passed = meas != meas_ps
    a, b = edges[0]
    return passed[:, a] | passed[:, b]
