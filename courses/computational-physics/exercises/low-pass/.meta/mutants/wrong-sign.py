import cmath
from math import pi


def dft(samples, sign=-1):
    size = len(samples)
    return [
        sum(samples[k] * cmath.exp(sign * 2j * pi * k * n / size) for k in range(size))
        for n in range(size)
    ]


def low_pass(samples, cutoff):
    bins = dft(samples)
    size = len(bins)
    kept = [value if min(n, size - n) <= cutoff else 0 for n, value in enumerate(bins)]
    return [value.real / size for value in dft(kept, sign=-1)]
