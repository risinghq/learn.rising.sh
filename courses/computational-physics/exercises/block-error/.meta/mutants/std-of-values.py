from math import sqrt


def block_error(series, size):
    n = len(series)
    mean = sum(series) / n
    variance = sum((x - mean) ** 2 for x in series) / (n - 1)
    return sqrt(variance / n)
