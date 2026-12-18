def segments(samples, size, hop):
    return [samples[s : s + size] for s in range(0, len(samples) - size + 2, hop)]
