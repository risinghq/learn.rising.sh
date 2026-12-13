def split(circuits):
    return [circuits[start : start + 5] for start in range(0, len(circuits), 4)]
