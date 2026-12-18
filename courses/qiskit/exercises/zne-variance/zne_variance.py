import numpy as np


def extrapolation_weights(factors, degree):
    """Weights w such that the fit's value at factor 0 is sum(w * values)."""
    return np.zeros(len(factors))  # TODO: one weight per noise factor


def noise_gain(factors, degree):
    """How many times the shot noise of one point grows at factor 0."""
    return 1.0  # TODO: combine the weights of extrapolation_weights


for factors in ([1, 3, 5], [1, 2, 3], [1, 5, 9]):
    for degree in (1, 2):
        w = extrapolation_weights(factors, degree)
        gain = noise_gain(factors, degree)
        print(factors, degree, np.round(w, 3), f"gain {gain:.2f}")
