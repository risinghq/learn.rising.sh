import numpy as np
from pytest import approx

from msd import mean_squared_displacement


def test_two_small_walks():
    got = mean_squared_displacement(np.array([[0, 1, 2], [0, -1, 0]]))
    assert got == approx([0.0, 1.0, 2.0]), (
        f"For [[0, 1, 2], [0, -1, 0]], mean_squared_displacement returns {got!r}."
    )


def test_a_start_that_is_not_zero():
    got = mean_squared_displacement(np.array([[5, 6, 8], [-2, -2, -5]]))
    assert got == approx([0.0, 0.5, 9.0]), (
        f"For [[5, 6, 8], [-2, -2, -5]], mean_squared_displacement returns {got!r}."
    )


def test_opposite_walkers_do_not_cancel():
    got = mean_squared_displacement(np.array([[0, 3], [0, -3]]))
    assert got == approx([0.0, 9.0]), (
        f"For [[0, 3], [0, -3]], mean_squared_displacement returns {got!r}."
    )


def test_the_result_has_one_value_per_time():
    got = mean_squared_displacement(np.zeros((7, 12)))
    assert got.shape == (12,), f"The result has shape {got.shape!r}, not (12,)."


def test_a_random_walk_spreads_like_its_time():
    rng = np.random.default_rng(0)
    moves = rng.choice([-1, 1], size=(20000, 100))
    paths = np.concatenate([np.zeros((20000, 1), dtype=int), np.cumsum(moves, axis=1)], axis=1)
    got = mean_squared_displacement(paths)
    assert got[100] == approx(100, abs=5), (
        f"After 100 steps of 20000 random walkers, the value is {got[100]!r}, not about 100."
    )
