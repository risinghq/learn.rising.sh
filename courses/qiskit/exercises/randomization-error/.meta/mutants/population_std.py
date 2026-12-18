import numpy as np


def twirled_mean(bits):
    means = bits.mean(axis=1)
    return means.mean(), np.std(means) / np.sqrt(len(means))
