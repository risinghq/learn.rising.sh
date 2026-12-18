def section_crossings(states):
    return [
        (after[1], after[3])
        for before, after in zip(states, states[1:])
        if before[0] < 0 <= after[0]
    ]
