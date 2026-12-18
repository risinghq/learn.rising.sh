import cmath
from math import pi


def dft(samples, sign=-1):
    size = len(samples)
    return [
        sum(samples[k] * cmath.exp(sign * 2j * pi * k * n / size) for k in range(size))
        for n in range(size)
    ]


def low_pass(samples, cutoff):
    return []
