import numpy as np

from vacf import vacf


def one_atom(values):
    vel = np.zeros((len(values), 1, 3))
    vel[:, 0, 0] = values
    return vel


def test_constant_velocity():
    vel = np.tile(np.array([1.0, 2.0, 2.0]), (5, 3, 1))
    got = vacf(vel, 3)
    assert np.allclose(got, 9.0), f"Got {got}."


def test_every_origin_counts():
    got = vacf(one_atom([1.0, 2.0, 3.0]), 2)
    assert np.allclose(got, [14 / 3, 4.0, 3.0]), f"Got {got}."


def test_a_flipping_velocity():
    got = vacf(one_atom([1.0, -1.0, 1.0, -1.0]), 2)
    assert np.allclose(got, [1.0, -1.0, 1.0]), f"Got {got}."


def test_atoms_are_averaged():
    vel = np.zeros((3, 2, 3))
    vel[:, 0, 0] = 1.0
    vel[:, 1, 1] = 3.0
    got = vacf(vel, 1)
    assert np.allclose(got, [5.0, 5.0]), f"Got {got}."


def test_all_three_axes_count():
    vel = np.zeros((2, 1, 3))
    vel[0, 0] = [1.0, 2.0, 3.0]
    vel[1, 0] = [4.0, 5.0, 6.0]
    got = vacf(vel, 1)
    assert np.allclose(got, [45.5, 32.0]), f"Got {got}."


def test_the_length():
    assert vacf(one_atom(np.ones(9)), 6).shape == (7,)
