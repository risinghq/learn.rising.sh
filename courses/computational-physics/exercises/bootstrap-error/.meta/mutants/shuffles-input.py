import numpy as np


def bootstrap_error(data, stat, n_boot=1000, seed=0):
    rng = np.random.default_rng(seed)
    n = len(data)
    values = []
    for _ in range(n_boot):
        idx = rng.integers(0, n, size=n)
        data[:] = data[idx]
        values.append(stat(data))
    return float(np.std(values))
