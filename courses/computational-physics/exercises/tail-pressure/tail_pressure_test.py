import math

import pytest

from tail_pressure import tail_pressure


def test_unit_density_and_cutoff():
    got = tail_pressure(1.0, 1.0)
    expected = 16 / 3 * math.pi * (2 / 3 - 1)
    assert got == pytest.approx(expected), f"Expected {expected}, got {got}."


def test_cutoff_two_and_a_half():
    got = tail_pressure(0.8, 2.5)
    assert got == pytest.approx(-0.6841, abs=1e-3), f"Expected -0.6841, got {got}."


def test_scales_with_density_squared():
    one = tail_pressure(0.5, 2.0)
    two = tail_pressure(1.0, 2.0)
    assert two == pytest.approx(4 * one), f"Expected {4 * one}, got {two}."


def test_shrinks_as_the_cutoff_grows():
    near = abs(tail_pressure(0.8, 2.0))
    far = abs(tail_pressure(0.8, 3.0))
    assert far < near, f"Expected |P| at rc=3 below |P| at rc=2, got {far} and {near}."


def test_negative_beyond_the_minimum():
    assert tail_pressure(0.8, 2.0) < 0, "Expected a negative pressure."
