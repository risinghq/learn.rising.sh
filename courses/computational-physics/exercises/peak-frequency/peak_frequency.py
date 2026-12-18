import cmath
from math import pi


def dft(samples):
    count = len(samples)
    return [
        sum(samples[k] * cmath.exp(-2j * pi * k * n / count) for k in range(count))
        for n in range(count)
    ]


def peak_frequency(samples, rate):
    return 0.0
