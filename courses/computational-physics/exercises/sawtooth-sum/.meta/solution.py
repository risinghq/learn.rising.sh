from math import sin


def sawtooth_sum(t, terms):
    total = 0.0
    for n in range(1, terms + 1):
        total += 2 * (-1) ** (n + 1) / n * sin(n * t)
    return round(total, 4)
