def corrected(counts, flip0, flip1):
    seen = counts.get("1", 0) / sum(counts.values())
    estimate = (seen - flip0) / (1 - flip0 - flip1)
    return min(1.0, max(0.0, estimate))
