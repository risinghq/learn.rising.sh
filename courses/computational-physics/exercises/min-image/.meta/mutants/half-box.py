import numpy as np


def min_image(dx, L):
    return dx - (L / 2) * np.round(dx / L)
