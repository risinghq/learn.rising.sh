import numpy as np
import pytest

from radial_moment import radial_moment


def test_two_points():
    got = radial_moment([1.0, 2.0], [1.0, 1.0], 1)
    assert got == pytest.approx(1.5), f"Expected 1.5, got {got}."


def test_density_is_u_squared():
    got = radial_moment([1.0, 2.0], [1.0, 2.0], 2)
    assert got == pytest.approx(3.4), f"Expected 3.4, got {got}."


def test_scale_of_u_does_not_matter():
    got = radial_moment([1.0, 2.0], [3.0, 6.0], 2)
    assert got == pytest.approx(3.4), f"Expected 3.4, got {got}."


def test_power_zero_is_one():
    got = radial_moment([1.0, 2.0, 3.0], [0.5, 2.0, 1.0], 0)
    assert got == pytest.approx(1.0), f"Expected 1.0, got {got}."


def test_hydrogen_ground_state():
    r = np.arange(0.01, 40.0, 0.01)
    u = r * np.exp(-r)
    first = radial_moment(r, u, 1)
    second = radial_moment(r, u, 2)
    inverse = radial_moment(r, u, -1)
    assert first == pytest.approx(1.5, abs=2e-3), f"Expected <r> = 1.5, got {first}."
    assert second == pytest.approx(3.0, abs=5e-3), f"Expected <r^2> = 3, got {second}."
    assert inverse == pytest.approx(1.0, abs=2e-3), f"Expected <1/r> = 1, got {inverse}."
