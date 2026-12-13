def conflicts(values):
    pairs = []
    for long in values:
        for short in values:
            if short != long and short in long and (short, long) not in pairs:
                pairs.append((short, long))
    return pairs
