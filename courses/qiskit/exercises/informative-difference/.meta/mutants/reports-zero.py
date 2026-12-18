def informative_difference(ideal, noisy):
    kept = [abs(i - r) for i, r in zip(ideal, noisy) if abs(i) > 1e-9]
    if not kept:
        return 0.0
    return 100 * sum(kept) / len(kept)
