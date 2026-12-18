import numpy as np


def bootstrap_error(data, stat, n_boot=1000, seed=0):
    rng = np.random.default_rng(seed)
    values = [stat(rng.permutation(data)) for _ in range(n_boot)]
    return float(np.std(values))
