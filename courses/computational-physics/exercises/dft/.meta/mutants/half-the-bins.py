import cmath
from math import pi


def dft(samples):
    count = len(samples)
    bins = []
    for n in range(count // 2 + 1):
        total = 0j
        for k in range(count):
            total += samples[k] * cmath.exp(-2j * pi * k * n / count)
        bins.append(total)
    return bins
