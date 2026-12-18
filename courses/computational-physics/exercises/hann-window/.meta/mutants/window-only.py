from math import cos, pi


def hann_window(samples):
    size = len(samples)
    return [(0.5 - 0.5 * cos(2 * pi * k / size)) for k, value in enumerate(samples)]
