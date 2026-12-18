def section_crossings(states):
    points = []
    for before, after in zip(states, states[1:]):
        if before[0] * after[0] < 0 or (before[0] < 0 <= after[0]):
            fraction = -before[0] / (after[0] - before[0])
            points.append(
                (
                    before[1] + fraction * (after[1] - before[1]),
                    before[3] + fraction * (after[3] - before[3]),
                )
            )
    return points
