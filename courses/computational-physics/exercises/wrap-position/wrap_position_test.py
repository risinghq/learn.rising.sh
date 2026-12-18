import numpy as np
import pytest

from wrap_position import wrap_position


def test_an_atom_inside_stays_put():
    got = wrap_position(np.array([1.0, 9.5]), 10.0)
    assert got == pytest.approx([1.0, 9.5]), f"Got {got}."


def test_an_atom_past_the_far_wall_returns_near_zero():
    got = wrap_position(np.array([10.5]), 10.0)
    assert got == pytest.approx([0.5]), f"Expected 0.5, got {got}."


def test_an_atom_past_the_near_wall_returns_near_L():
    got = wrap_position(np.array([-0.5]), 10.0)
    assert got == pytest.approx([9.5]), f"Expected 9.5, got {got}."


def test_the_result_is_always_inside_the_box():
    x = np.array([-25.0, -10.0, 0.0, 10.0, 37.3])
    got = wrap_position(x, 10.0)
    assert ((got >= 0) & (got < 10.0)).all(), f"Got {got}."
