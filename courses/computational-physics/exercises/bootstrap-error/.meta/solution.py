import numpy as np


def bootstrap_error(data, stat, n_boot=1000, seed=0):
    data = np.asarray(data)
    rng = np.random.default_rng(seed)
    n = len(data)
    values = [stat(data[rng.integers(0, n, size=n)]) for _ in range(n_boot)]
    return float(np.std(values))
