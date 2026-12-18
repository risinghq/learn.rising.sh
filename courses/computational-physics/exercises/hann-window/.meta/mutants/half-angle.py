from math import cos, pi


def hann_window(samples):
    size = len(samples)
    return [value * (0.5 - 0.5 * cos(pi * k / size)) for k, value in enumerate(samples)]
