import numpy as np
import pytest

from packet_width import packet_width

X = np.linspace(-20.0, 20.0, 2001)


def gaussian(sigma, centre=0.0):
    return np.exp(-((X - centre) ** 2) / (4 * sigma**2)) * (1 + 0j)


def test_a_gaussian_has_the_width_it_was_built_with():
    got = packet_width(X, gaussian(1.5))
    assert got == pytest.approx(1.5, rel=1e-6), f"Expected 1.5, got {got}."


def test_moving_the_packet_does_not_change_its_width():
    got = packet_width(X, gaussian(1.0, centre=4.0))
    assert got == pytest.approx(1.0, rel=1e-6), f"Expected 1.0, got {got}."


def test_the_size_and_the_phase_do_not_matter():
    psi = 3.0 * np.exp(0.5j * X + 0.3j) * gaussian(2.0)
    got = packet_width(X, psi)
    assert got == pytest.approx(2.0, rel=1e-6), f"Expected 2.0, got {got}."
