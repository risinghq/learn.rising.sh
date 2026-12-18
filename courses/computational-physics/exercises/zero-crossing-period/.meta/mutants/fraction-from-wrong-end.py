def zero_crossing_period(times, values):
    crossings = []
    for i in range(len(values) - 1):
        if values[i] < 0 <= values[i + 1]:
            fraction = values[i + 1] / (values[i + 1] - values[i])
            crossings.append(times[i] + fraction * (times[i + 1] - times[i]))
    if len(crossings) < 2:
        return None
    return (crossings[-1] - crossings[0]) / (len(crossings) - 1)
