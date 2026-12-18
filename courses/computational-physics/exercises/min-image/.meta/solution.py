import numpy as np


def min_image(dx, L):
    return dx - L * np.round(dx / L)
