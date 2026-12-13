def z_from_counts(counts, k):
    total = sum(counts.values())
    return sum(n * (1 - 2 * int(bits[k])) for bits, n in counts.items()) / total
