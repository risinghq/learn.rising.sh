import math

import pytest

from phase_shift import phase_shift


def sample(k, delta, r1, r2, amplitude=1.0):
    return (
        k,
        r1,
        amplitude * math.sin(k * r1 + delta),
        r2,
        amplitude * math.sin(k * r2 + delta),
    )


def test_positive_shift():
    got = phase_shift(*sample(0.5, 0.7, 6.0, 7.0))
    assert got == pytest.approx(0.7), f"Expected 0.7, got {got}."


def test_negative_shift():
    got = phase_shift(*sample(0.8, -0.5, 6.0, 7.5))
    assert got == pytest.approx(-0.5), f"Expected -0.5, got {got}."


def test_zero_shift():
    got = phase_shift(*sample(1.0, 0.0, 5.0, 6.0))
    assert got == pytest.approx(0.0, abs=1e-12), f"Expected 0, got {got}."


def test_amplitude_does_not_matter():
    got = phase_shift(*sample(0.6, 0.3, 6.0, 7.0, amplitude=37.0))
    assert got == pytest.approx(0.3), f"Expected 0.3, got {got}."


def test_large_shift_wraps_by_pi():
    got = phase_shift(*sample(0.5, 2.0, 6.0, 7.0))
    assert got == pytest.approx(2.0 - math.pi), f"Expected {2.0 - math.pi}, got {got}."
