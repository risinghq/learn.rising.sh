import numpy as np

from zne_variance import extrapolation_weights, noise_gain


def test_line_through_one_three_five():
    got = np.round(extrapolation_weights([1, 3, 5], 1), 4).tolist()
    assert got == [1.0833, 0.3333, -0.4167], (
        f"For factors [1, 3, 5] and degree 1, `extrapolation_weights` returns {got}."
    )


def test_quadratic_through_one_two_three():
    got = np.round(extrapolation_weights([1, 2, 3], 2), 4).tolist()
    assert got == [3.0, -3.0, 1.0], (
        f"For factors [1, 2, 3] and degree 2, `extrapolation_weights` returns {got}."
    )


def test_weights_reproduce_the_fit():
    factors = [1, 2, 4, 7]
    values = [0.91, 0.84, 0.70, 0.55]
    got = float(np.dot(extrapolation_weights(factors, 2), values))
    want = float(np.polyfit(factors, values, 2)[-1])
    assert abs(got - want) < 1e-9, (
        f"For factors {factors} and degree 2, the weights give {got:.4f}, "
        f"but the fit gives {want:.4f} at factor 0."
    )


def test_gain_of_the_line_and_the_quadratic():
    got = [round(float(noise_gain([1, 3, 5], d)), 2) for d in (1, 2)]
    assert got == [1.21, 2.28], (
        f"For factors [1, 3, 5], `noise_gain` returns {got} for degrees 1 and 2."
    )
