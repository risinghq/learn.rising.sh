import numpy as np


def shot_noise(value, shots, rng):
    return value + rng.normal(0, 1 / np.sqrt(shots))
