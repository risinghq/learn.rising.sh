import numpy as np
import pytest

from temperature import temperature


def test_atoms_at_rest_are_cold():
    got = temperature(np.zeros((5, 3)))
    assert got == pytest.approx(0.0), f"Expected 0, got {got}."


def test_unit_components_give_unit_temperature():
    got = temperature(np.ones((4, 3)))
    assert got == pytest.approx(1.0), f"Expected 1, got {got}."


def test_two_atoms_with_one_component_each():
    v = np.array([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]])
    got = temperature(v)
    assert got == pytest.approx(1 / 3), f"Expected 1/3, got {got}."


def test_the_temperature_scales_with_the_square_of_the_speed():
    v = np.array([[1.0, 2.0, 2.0], [2.0, 1.0, 2.0], [2.0, 2.0, 1.0]])
    got = temperature(2 * v) / temperature(v)
    assert got == pytest.approx(4.0), f"Doubling v should give 4, got {got}."
