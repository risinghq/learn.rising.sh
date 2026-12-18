def autocorrelation(series, lag):
    n = len(series)
    mean = sum(series) / n
    top = sum((series[t] - mean) * (series[t + lag] - mean) for t in range(n - lag)) / (n - lag)
    bottom = sum((x - mean) ** 2 for x in series) / n
    return top / bottom
