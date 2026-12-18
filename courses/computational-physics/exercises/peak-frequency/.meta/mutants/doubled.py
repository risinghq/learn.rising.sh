import cmath
from math import pi


def dft(samples):
    count = len(samples)
    return [
        sum(samples[k] * cmath.exp(-2j * pi * k * n / count) for k in range(count))
        for n in range(count)
    ]


def peak_frequency(samples, rate):
    count = len(samples)
    sizes = [abs(value) for value in dft(samples)]
    best = max(range(1, count // 2 + 1), key=lambda n: sizes[n])
    return round(best * rate / count * 2, 2)
