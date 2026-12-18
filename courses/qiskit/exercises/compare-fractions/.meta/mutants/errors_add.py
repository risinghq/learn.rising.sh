from math import sqrt


def good_fraction(counts):
    shots = sum(counts.values())
    good = sum(count for bits, count in counts.items() if len(set(bits)) == 1)
    p = good / shots
    return p, p * (1 - p) / shots


def separation(before, after):
    p_before, variance_before = good_fraction(before)
    p_after, variance_after = good_fraction(after)
    return (p_after - p_before) / (sqrt(variance_before) + sqrt(variance_after))
