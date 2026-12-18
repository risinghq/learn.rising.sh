def corrected(counts, flip0, flip1):
    seen = counts.get("1", 0) / sum(counts.values())
    return (seen - flip0) / (1 - flip0 - flip1)
