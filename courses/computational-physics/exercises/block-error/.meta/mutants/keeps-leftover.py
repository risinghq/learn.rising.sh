from math import sqrt


def block_error(series, size):
    blocks = [series[k : k + size] for k in range(0, len(series), size)]
    means = [sum(b) / len(b) for b in blocks]
    nb = len(means)
    mean = sum(means) / nb
    variance = sum((m - mean) ** 2 for m in means) / (nb - 1)
    return sqrt(variance / nb)
