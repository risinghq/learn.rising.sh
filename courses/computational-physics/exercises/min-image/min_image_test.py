import numpy as np
import pytest

from min_image import min_image


def test_a_close_pair_is_unchanged():
    got = min_image(0.3, 10.0)
    assert got == pytest.approx(0.3), f"Expected 0.3, got {got}."


def test_a_far_pair_reaches_through_the_wall():
    got = min_image(9.0, 10.0)
    assert got == pytest.approx(-1.0), f"Expected -1, got {got}."


def test_a_far_negative_pair_wraps_up():
    got = min_image(-7.0, 10.0)
    assert got == pytest.approx(3.0), f"Expected 3, got {got}."


def test_arrays_wrap_element_by_element():
    got = min_image(np.array([6.0, -6.0, 4.9]), 10.0)
    assert got == pytest.approx([-4.0, 4.0, 4.9]), f"Got {got}."
