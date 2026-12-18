import numpy as np
import pytest

from virial_sum import virial_sum


def test_pair_at_the_minimum_has_no_virial():
    pos = np.array([[0.0, 0.0, 0.0], [2 ** (1 / 6), 0.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    assert got == pytest.approx(0.0, abs=1e-9), f"Expected 0, got {got}."


def test_close_pair_is_repulsive():
    pos = np.array([[0.0, 0.0, 0.0], [1.0, 0.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    assert got == pytest.approx(24.0), f"Expected 24, got {got}."


def test_distant_pair_is_attractive():
    pos = np.array([[0.0, 0.0, 0.0], [2.0, 0.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    assert got == pytest.approx(-0.36328125), f"Expected -0.36328125, got {got}."


def test_the_pair_reaches_through_the_wall():
    pos = np.array([[0.5, 0.0, 0.0], [9.5, 0.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    assert got == pytest.approx(24.0), f"Expected 24, got {got}."


def test_a_pair_beyond_the_cutoff_adds_nothing():
    pos = np.array([[0.0, 0.0, 0.0], [3.5, 0.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    assert got == pytest.approx(0.0), f"Expected 0, got {got}."


def test_three_atoms_add_three_pairs():
    pos = np.array([[0.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]])
    got = virial_sum(pos, 10.0, 3.0)
    expected = 24 + 24 + 24 * (2 * 2**-6 - 2**-3)
    assert got == pytest.approx(expected), f"Expected {expected}, got {got}."
