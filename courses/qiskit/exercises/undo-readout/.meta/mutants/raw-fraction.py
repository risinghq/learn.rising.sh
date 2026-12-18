def corrected(counts, flip0, flip1):
    return counts.get("1", 0) / sum(counts.values())
