import numpy as np
import pytest

from rayleigh_quotient import rayleigh_quotient


def test_single_point():
    got = rayleigh_quotient([1.0], [0.0], 1.0)
    assert got == pytest.approx(1.0), f"Expected 1.0, got {got}."


def test_two_points_with_potential():
    got = rayleigh_quotient([1.0, 1.0], [1.0, 2.0], 1.0)
    assert got == pytest.approx(2.0), f"Expected 2.0, got {got}."


def test_scale_of_psi_does_not_matter():
    got = rayleigh_quotient([2.0, 2.0], [1.0, 2.0], 1.0)
    assert got == pytest.approx(2.0), f"Expected 2.0, got {got}."


def test_grid_spacing_enters_the_kinetic_term():
    got = rayleigh_quotient([1.0], [3.0], 0.5)
    assert got == pytest.approx(7.0), f"Expected 7.0, got {got}."


def test_gaussian_in_a_harmonic_well():
    x = np.arange(-8.0, 8.0, 0.05)
    got = rayleigh_quotient(np.exp(-(x**2) / 2), 0.5 * x**2, 0.05)
    assert got == pytest.approx(0.5, abs=2e-3), f"Expected 0.5, got {got}."


def test_wider_gaussian_costs_energy():
    x = np.arange(-8.0, 8.0, 0.05)
    best = rayleigh_quotient(np.exp(-(x**2) / 2), 0.5 * x**2, 0.05)
    wide = rayleigh_quotient(np.exp(-(x**2) / 8), 0.5 * x**2, 0.05)
    assert wide > best, f"Expected {wide} above {best}."
