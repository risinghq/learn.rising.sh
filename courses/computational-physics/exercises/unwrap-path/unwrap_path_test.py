import numpy as np

from unwrap_path import unwrap_path


def test_a_crossing_has_no_jump():
    frames = np.array([[[9.5, 1.0, 1.0]], [[0.5, 1.0, 1.0]]])
    got = unwrap_path(frames, 10.0)
    assert np.allclose(got[:, 0, 0], [9.5, 10.5]), f"Got x = {got[:, 0, 0]}."


def test_a_backward_crossing():
    frames = np.array([[[0.5, 0.0, 0.0]], [[9.5, 0.0, 0.0]]])
    got = unwrap_path(frames, 10.0)
    assert np.allclose(got[:, 0, 0], [0.5, -0.5]), f"Got x = {got[:, 0, 0]}."


def test_a_steady_drift_stays_straight():
    t = np.arange(8)
    x = (2.0 + 3.0 * t) % 10.0
    frames = np.zeros((8, 1, 3))
    frames[:, 0, 0] = x
    got = unwrap_path(frames, 10.0)
    assert np.allclose(got[:, 0, 0], 2.0 + 3.0 * t), f"Got x = {got[:, 0, 0]}."


def test_the_first_frame_is_kept():
    rng = np.random.default_rng(3)
    frames = rng.uniform(0, 10, size=(5, 4, 3))
    got = unwrap_path(frames, 10.0)
    assert np.allclose(got[0], frames[0]), "The first frame must not move."


def test_each_axis_and_atom_is_independent():
    frames = np.zeros((3, 2, 3))
    frames[:, 0, 1] = [9.0, 0.0, 1.0]
    frames[:, 1, 2] = [1.0, 0.0, 9.0]
    got = unwrap_path(frames, 10.0)
    assert np.allclose(got[:, 0, 1], [9.0, 10.0, 11.0])
    assert np.allclose(got[:, 1, 2], [1.0, 0.0, -1.0])
    assert np.allclose(got[:, 0, 0], 0.0)


def test_the_shape_is_kept():
    frames = np.zeros((6, 3, 3))
    assert unwrap_path(frames, 5.0).shape == (6, 3, 3)
