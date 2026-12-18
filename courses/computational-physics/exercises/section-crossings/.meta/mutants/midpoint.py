def section_crossings(states):
    return [
        ((before[1] + after[1]) / 2, (before[3] + after[3]) / 2)
        for before, after in zip(states, states[1:])
        if before[0] < 0 <= after[0]
    ]
