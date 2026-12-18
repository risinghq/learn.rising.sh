from math import cos, pi


def hann_window(samples):
    size = len(samples)
    return [value * (0.54 - 0.46 * cos(2 * pi * k / size)) for k, value in enumerate(samples)]
