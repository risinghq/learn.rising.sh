import numpy as np
import pytest

from all_pairs_force import all_pairs_force


def test_two_close_atoms_repel():
    pos = np.array([[0.0, 0.0, 0.0], [1.0, 0.0, 0.0]])
    got = all_pairs_force(pos, 10.0, 3.0)
    assert got[0] == pytest.approx([-24.0, 0, 0]), f"Atom 0: {got[0]}."
    assert got[1] == pytest.approx([24.0, 0, 0]), f"Atom 1: {got[1]}."


def test_two_distant_atoms_attract():
    pos = np.array([[0.0, 0.0, 0.0], [2.0, 0.0, 0.0]])
    got = all_pairs_force(pos, 10.0, 3.0)
    assert got[0] == pytest.approx([0.181640625, 0, 0]), f"Atom 0: {got[0]}."


def test_the_pair_reaches_through_the_wall():
    pos = np.array([[0.5, 0.0, 0.0], [9.5, 0.0, 0.0]])
    got = all_pairs_force(pos, 10.0, 3.0)
    assert got[0] == pytest.approx([24.0, 0, 0]), f"Atom 0: {got[0]}."
    assert got[1] == pytest.approx([-24.0, 0, 0]), f"Atom 1: {got[1]}."


def test_a_pair_beyond_the_cutoff_feels_nothing():
    pos = np.array([[0.0, 0.0, 0.0], [3.5, 0.0, 0.0]])
    got = all_pairs_force(pos, 10.0, 3.0)
    assert got == pytest.approx(np.zeros((2, 3))), f"Got {got}."


def test_the_total_force_is_zero():
    rng = np.random.default_rng(1)
    pos = rng.uniform(0, 5.0, size=(6, 3))
    got = all_pairs_force(pos, 5.0, 2.5)
    assert got.sum(axis=0) == pytest.approx([0, 0, 0], abs=1e-9), f"Sum {got.sum(axis=0)}."
