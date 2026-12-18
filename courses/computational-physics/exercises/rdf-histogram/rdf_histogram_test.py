import numpy as np
import pytest

from rdf_histogram import rdf_histogram


def shell(n, L, nbins, rmax, k):
    dr = rmax / nbins
    return n * (n / L**3) * 4 * np.pi / 3 * ((k + 1) ** 3 - k**3) * dr**3


def test_one_pair_fills_one_bin():
    pos = np.array([[0.0, 0.0, 0.0], [1.5, 0.0, 0.0]])
    got = rdf_histogram(pos, 10.0, 5, 5.0)
    want = 2 / shell(2, 10.0, 5, 5.0, 1)
    assert got[1] == pytest.approx(want), f"Bin 1: expected {want}, got {got[1]}."
    assert got[[0, 2, 3, 4]] == pytest.approx([0, 0, 0, 0]), f"Other bins: {got}."


def test_the_pair_reaches_through_the_wall():
    pos = np.array([[0.5, 0.0, 0.0], [9.0, 0.0, 0.0]])
    got = rdf_histogram(pos, 10.0, 5, 5.0)
    want = 2 / shell(2, 10.0, 5, 5.0, 1)
    assert got[1] == pytest.approx(want), f"Bin 1: expected {want}, got {got[1]}."


def test_a_pair_beyond_rmax_is_left_out():
    pos = np.array([[0.0, 0.0, 0.0], [4.0, 0.0, 0.0]])
    got = rdf_histogram(pos, 10.0, 5, 3.0)
    assert got == pytest.approx(np.zeros(5)), f"Got {got}."


def test_a_random_gas_is_near_one():
    rng = np.random.default_rng(3)
    pos = rng.uniform(0, 8.0, size=(200, 3))
    got = rdf_histogram(pos, 8.0, 4, 4.0)
    assert abs(got[1:].mean() - 1.0) < 0.1, f"Mean {got[1:].mean()}."
