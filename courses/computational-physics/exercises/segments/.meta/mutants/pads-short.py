def segments(samples, size, hop):
    out = []
    for s in range(0, len(samples) - size + 1, hop):
        out.append(samples[s : s + size])
    return out if out else [samples]
