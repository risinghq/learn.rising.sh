def autocorrelation(series, lag):
    n = len(series)
    mean = sum(series) / n
    top = sum((series[t] - mean) * (series[(t + lag) % n] - mean) for t in range(n))
    bottom = sum((x - mean) ** 2 for x in series)
    return top / bottom
