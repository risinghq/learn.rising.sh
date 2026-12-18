import numpy as np

from path_msd import path_msd


def line(speed, T=6):
    path = np.zeros((T, 1, 3))
    path[:, 0, 0] = speed * np.arange(T)
    return path


def test_a_ballistic_atom():
    got = path_msd(line(2.0), 4)
    assert np.allclose(got, [0, 4, 16, 36, 64]), f"Got {got}."


def test_lag_zero_is_zero():
    assert path_msd(line(1.0), 3)[0] == 0.0


def test_a_resting_atom():
    assert np.allclose(path_msd(np.ones((5, 2, 3)), 3), 0.0)


def test_every_origin_counts():
    path = np.zeros((3, 1, 3))
    path[:, 0, 0] = [0.0, 1.0, 3.0]
    got = path_msd(path, 2)
    assert np.allclose(got, [0, 2.5, 9.0]), f"Got {got}."


def test_atoms_are_averaged():
    path = np.zeros((4, 2, 3))
    path[:, 0, 0] = np.arange(4)
    path[:, 1, 1] = 3.0 * np.arange(4)
    got = path_msd(path, 2)
    assert np.allclose(got, [0, 5.0, 20.0]), f"Got {got}."


def test_all_three_axes_count():
    path = np.zeros((3, 1, 3))
    path[:, 0, :] = np.arange(3)[:, None] * np.array([1.0, 2.0, 2.0])
    got = path_msd(path, 1)
    assert np.allclose(got, [0, 9.0]), f"Got {got}."


def test_the_length():
    assert path_msd(line(1.0, 10), 7).shape == (8,)
