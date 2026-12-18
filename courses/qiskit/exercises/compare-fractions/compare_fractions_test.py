from math import isclose

from compare_fractions import separation


def check(before, after, expected):
    got = separation(before, after)
    assert isclose(got, expected, abs_tol=1e-6), (
        f"For before={before} and after={after}, `separation` returns {got}, not {expected}."
    )


def test_an_improvement_is_positive():
    check({"00": 80, "01": 20}, {"00": 90, "10": 10}, 2.0)


def test_all_ones_is_good_too():
    check({"000": 40, "111": 40, "001": 20}, {"000": 50, "111": 40, "101": 10}, 2.0)


def test_different_shots():
    check({"00": 250, "11": 250, "01": 500}, {"00": 24, "11": 16, "10": 60}, -1.9425717)


def test_no_change():
    check({"00": 80, "01": 20}, {"11": 80, "10": 20}, 0.0)
