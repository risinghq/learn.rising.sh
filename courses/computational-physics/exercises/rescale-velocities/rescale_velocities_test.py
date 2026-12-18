import numpy as np
import pytest

from rescale_velocities import rescale_velocities


def temp(v):
    return (v**2).sum() / (3 * len(v))


def test_the_result_has_the_target_temperature():
    v = np.array([[1.0, 2.0, 2.0], [0.5, -1.0, 3.0]])
    got = temp(rescale_velocities(v, 1.5))
    assert got == pytest.approx(1.5), f"Expected T = 1.5, got {got}."


def test_a_cold_system_is_heated():
    v = 0.01 * np.ones((4, 3))
    got = temp(rescale_velocities(v, 2.0))
    assert got == pytest.approx(2.0), f"Expected T = 2, got {got}."


def test_directions_are_kept():
    v = np.array([[1.0, 0.0, 0.0], [0.0, 2.0, 0.0]])
    got = rescale_velocities(v, 3.0)
    assert got[0, 1] == 0 and got[1, 0] == 0, f"Directions changed: {got}."
    assert got[1, 1] / got[0, 0] == pytest.approx(2.0), f"Ratio changed: {got}."


def test_the_input_is_not_changed():
    v = np.array([[1.0, 1.0, 1.0]])
    rescale_velocities(v, 4.0)
    assert (v == 1.0).all(), f"The input was changed to {v}."
