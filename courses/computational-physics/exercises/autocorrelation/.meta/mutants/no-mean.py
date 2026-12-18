def autocorrelation(series, lag):
    n = len(series)
    top = sum(series[t] * series[t + lag] for t in range(n - lag))
    bottom = sum(x**2 for x in series)
    return top / bottom
