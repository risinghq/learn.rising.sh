import math

import numpy as np

from exponential_zne import extrapolate_exp, factors, values


def test_with_the_ghz_points_the_error_drops_below_0_001():
    got = extrapolate_exp(factors, values)
    assert abs(got - 1) < 1e-3, f"With the GHZ `values` it returns {got:.4f}."


def test_other_exponentials():
    for fs, e0, gamma in [([1, 3, 5, 7], 0.8, 0.07), ([1, 2], 1.0, -np.log(0.9))]:
        vs = [round(float(e0 * np.exp(-gamma * c)), 4) for c in fs]
        got = extrapolate_exp(fs, vs)
        assert math.isclose(got, e0, abs_tol=1e-3), (
            f"With factors = {fs} and values = {vs} it returns {round(got, 4)}."
        )
