from math import sqrt


def block_error(series, size):
    nb = len(series) // size
    means = [sum(series[b * size : (b + 1) * size]) / size for b in range(nb)]
    mean = sum(means) / nb
    variance = sum((m - mean) ** 2 for m in means) / (nb - 1)
    return sqrt(variance / nb)
