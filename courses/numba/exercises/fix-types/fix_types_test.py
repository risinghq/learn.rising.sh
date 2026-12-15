import numpy as np
from numba.core.dispatcher import Dispatcher
from pytest import approx

from fix_types import rescale


def test_the_smallest_becomes_lo_and_the_largest_hi():
    got = rescale(np.array([2.0, 4.0, 6.0]), 0.0, 1.0)
    assert got.tolist() == approx([0.0, 0.5, 1.0]), (
        f"2, 4 and 6 map to 0, 0.5 and 1. rescale returns {got.tolist()}."
    )


def test_the_range_can_start_away_from_zero():
    got = rescale(np.array([10.0, 20.0]), -1.0, 3.0)
    assert got.tolist() == approx([-1.0, 3.0]), (
        f"10 maps to lo = -1 and 20 to hi = 3. rescale returns {got.tolist()}."
    )


def test_equal_values_give_an_array_of_lo():
    got = rescale(np.array([5.0, 5.0, 5.0]), 2.0, 9.0)
    assert got.tolist() == [2.0, 2.0, 2.0], (
        f"With no spread every value maps to lo = 2. rescale returns {got!r}."
    )


def test_a_single_value_is_one_equal_value():
    got = rescale(np.array([7.0]), 1.0, 2.0)
    assert got.tolist() == [1.0], f"One value maps to lo = 1. rescale returns {got!r}."


def test_stays_compiled():
    assert isinstance(rescale, Dispatcher), (
        "rescale runs as plain Python. Keep @njit above it and fix the types."
    )
