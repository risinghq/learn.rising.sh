import cmath
from math import pi


def fft(samples):
    size = len(samples)
    if size == 1:
        return list(samples)
    even = fft(samples[: size // 2])
    odd = fft(samples[size // 2 :])
    bins = [0j] * size
    for n in range(size // 2):
        twist = cmath.exp(-2j * pi * n / size) * odd[n]
        bins[n] = even[n] + twist
        bins[n + size // 2] = even[n] - twist
    return bins
