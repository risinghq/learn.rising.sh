import pytest

from lj_pair import lj_pair


def test_at_sigma_the_energy_is_zero_and_the_force_repels():
    energy, force = lj_pair(1.0)
    assert energy == pytest.approx(0.0, abs=1e-12), f"Energy at r = 1: {energy}."
    assert force == pytest.approx(24.0), f"Force at r = 1: {force}."


def test_at_the_minimum_the_force_vanishes():
    r = 2 ** (1 / 6)
    energy, force = lj_pair(r)
    assert energy == pytest.approx(-1.0), f"Energy at the minimum: {energy}."
    assert force == pytest.approx(0.0, abs=1e-9), f"Force at the minimum: {force}."


def test_far_apart_the_atoms_attract():
    energy, force = lj_pair(2.0)
    assert energy == pytest.approx(-0.0615234375), f"Energy at r = 2: {energy}."
    assert force == pytest.approx(-0.181640625), f"Force at r = 2: {force}."
