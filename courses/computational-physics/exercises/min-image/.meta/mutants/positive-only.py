import numpy as np


def min_image(dx, L):
    return np.where(dx > L / 2, dx - L, dx)
