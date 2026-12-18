import numpy as np


def shot_noise(value, shots, rng):
    spread = np.sqrt(1 - value**2) / np.sqrt(shots)
    return float(np.clip(value + rng.normal(0, spread), -1, 1))
