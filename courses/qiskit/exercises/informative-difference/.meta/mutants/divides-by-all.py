def informative_difference(ideal, noisy):
    kept = [abs(i - r) for i, r in zip(ideal, noisy) if abs(i) > 1e-9]
    if not kept:
        return None
    return 100 * sum(kept) / len(ideal)
