import numpy as np
from randomization_error import twirled_mean


def rows(ones, shots):
    return np.array([[shot < count for shot in range(shots)] for count in ones])


def check(ones, shots, mean, error):
    got = twirled_mean(rows(ones, shots))
    assert np.allclose(got, (mean, error), atol=1e-6), (
        f"For {shots} shots with {ones} ones per randomization, `twirled_mean` returns {got}."
    )


def test_four_randomizations():
    check([0, 0, 4, 4], 8, 0.25, 0.1443376)


def test_equal_randomizations_have_no_spread():
    check([3, 3, 3], 12, 0.25, 0.0)


def test_one_that_stands_out():
    check([1, 1, 1, 1, 16], 20, 0.2, 0.15)
