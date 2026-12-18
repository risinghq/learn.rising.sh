import numpy as np


def reduced_chi2(y, model, sigma, n_params):
    r = (np.asarray(y, dtype=float) - model) ** 2 / sigma
    return float(np.sum(r) / (len(r) - n_params))
