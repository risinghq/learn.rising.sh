import numpy as np


def extrapolation_weights(factors, degree):
    """Weights w such that the fit's value at factor 0 is sum(w * values)."""
    rows = np.eye(len(factors))
    return np.array([np.polyfit(factors, row, degree)[-1] for row in rows])


def noise_gain(factors, degree):
    """How many times the shot noise of one point grows at factor 0."""
    w = extrapolation_weights(factors, degree)
    return float(np.sqrt(np.sum(w**2)))


for factors in ([1, 3, 5], [1, 2, 3], [1, 5, 9]):
    for degree in (1, 2):
        w = extrapolation_weights(factors, degree)
        gain = noise_gain(factors, degree)
        print(factors, degree, np.round(w, 3), f"gain {gain:.2f}")
