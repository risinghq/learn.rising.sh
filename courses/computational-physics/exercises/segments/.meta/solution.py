def segments(samples, size, hop):
    return [samples[start : start + size] for start in range(0, len(samples) - size + 1, hop)]
