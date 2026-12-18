def zero_crossing_period(times, values):
    dt = times[1] - times[0]
    crossings = []
    for i in range(len(values) - 1):
        if values[i] < 0 <= values[i + 1]:
            fraction = -values[i] / (values[i + 1] - values[i])
            crossings.append(i * dt + fraction * dt)
    if len(crossings) < 2:
        return None
    return (crossings[-1] - crossings[0]) / (len(crossings) - 1)
