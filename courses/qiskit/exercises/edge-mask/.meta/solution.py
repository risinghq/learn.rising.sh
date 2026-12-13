import numpy as np


def edge_mask(meas, meas_ps, edges):
    meas, meas_ps = np.array(meas, dtype=bool), np.array(meas_ps, dtype=bool)
    passed = meas != meas_ps
    keep = np.ones(len(meas), dtype=bool)
    for a, b in edges:
        keep &= passed[:, a] | passed[:, b]
    return keep
