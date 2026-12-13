def z_from_counts(counts, k):
    return sum(n * (1 - 2 * int(bits[-1 - k])) for bits, n in counts.items())
