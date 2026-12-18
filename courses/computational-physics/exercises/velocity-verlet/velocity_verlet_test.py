import numpy as np
import pytest

from velocity_verlet import velocity_verlet


def spring(x):
    return -x


def test_one_step_of_a_spring():
    x, v = velocity_verlet(1.0, 0.0, 0.1, spring)
    assert x == pytest.approx(0.995), f"Expected x = 0.995, got {x}."
    assert v == pytest.approx(-0.09975), f"Expected v = -0.09975, got {v}."


def test_constant_acceleration_is_exact():
    x, v = velocity_verlet(0.0, 1.0, 0.5, lambda x: 2.0)
    assert x == pytest.approx(0.75), f"Expected x = 0.75, got {x}."
    assert v == pytest.approx(2.0), f"Expected v = 2, got {v}."


def test_arrays_are_stepped_together():
    x, v = velocity_verlet(np.array([1.0, 2.0]), np.zeros(2), 0.1, spring)
    assert x == pytest.approx([0.995, 1.99]), f"Got {x}."


def test_the_energy_stays_close_to_its_start():
    x, v = 1.0, 0.0
    for _ in range(1000):
        x, v = velocity_verlet(x, v, 0.05, spring)
    energy = 0.5 * v**2 + 0.5 * x**2
    assert abs(energy - 0.5) < 1e-3, f"The energy drifted to {energy}."
