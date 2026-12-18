from math import cos, pi


def hann_window(samples):
    size = len(samples)
    return [value * (0.5 - 0.5 * cos(2 * pi * k / (size - 1))) for k, value in enumerate(samples)]
