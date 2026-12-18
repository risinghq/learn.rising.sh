from pytest import approx

from autocorrelation import autocorrelation


def test_lag_zero_is_one():
    got = autocorrelation([1, -1, 1, -1], 0)
    assert got == approx(1.0), f"Expected 1.0, got {got}."


def test_neighbours_in_a_zigzag_disagree():
    got = autocorrelation([1, -1, 1, -1], 1)
    assert got == approx(-0.75), f"Expected -0.75, got {got}."


def test_two_steps_apart_they_agree_again():
    got = autocorrelation([1, -1, 1, -1], 2)
    assert got == approx(0.5), f"Expected 0.5, got {got}."


def test_the_mean_is_removed_first():
    got = autocorrelation([3, 1, 3, 1], 1)
    assert got == approx(-0.75), f"Expected -0.75, got {got}."
