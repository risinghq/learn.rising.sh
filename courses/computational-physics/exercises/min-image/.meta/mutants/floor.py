import numpy as np


def min_image(dx, L):
    return dx - L * np.floor(dx / L)
