import numpy as np
from numba import njit
from numba.core.dispatcher import Dispatcher

from heat_step import heat_step
from speedup import speedup

TARGET = 1.5
"""On a 2000 by 2000 grid the row-first loop runs about 4 times as fast as the column-first one,
and under 2 times on some busy machines. The column-first loop itself scores about 1."""


@njit
def by_column(u, k):
    out = u.copy()
    for j in range(1, u.shape[1] - 1):
        for i in range(1, u.shape[0] - 1):
            out[i, j] = u[i, j] + k * (
                u[i + 1, j] + u[i - 1, j] + u[i, j + 1] + u[i, j - 1] - 4 * u[i, j]
            )
    return out


def slices(u, k):
    out = u.copy()
    out[1:-1, 1:-1] = u[1:-1, 1:-1] + k * (
        u[2:, 1:-1] + u[:-2, 1:-1] + u[1:-1, 2:] + u[1:-1, :-2] - 4 * u[1:-1, 1:-1]
    )
    return out


def hot_point():
    u = np.zeros((5, 5))
    u[2, 2] = 1.0
    return u


def test_a_hot_point_spreads_to_its_four_neighbours():
    got = heat_step(hot_point(), 0.1)
    expected = np.zeros((5, 5))
    expected[2, 2] = 0.6
    expected[1, 2] = expected[3, 2] = expected[2, 1] = expected[2, 3] = 0.1
    assert np.allclose(got, expected), (
        f"With k = 0.1 the hot point keeps 1 - 4 × 0.1 = 0.6 and each of its four "
        f"neighbours gets 0.1. The new values must come from the old grid only. "
        f"heat_step returns\n{np.round(got, 4)}"
    )


def test_the_input_is_left_unchanged():
    u = hot_point()
    heat_step(u, 0.1)
    assert u[2, 2] == 1.0 and u.sum() == 1.0, (
        "heat_step changed the grid it was given. Write the step into a new array."
    )


def test_the_edges_stay_fixed():
    u = np.random.default_rng(7).random((6, 9))
    got = heat_step(u, 0.2)
    edges = [(got[0], u[0]), (got[-1], u[-1]), (got[:, 0], u[:, 0]), (got[:, -1], u[:, -1])]
    assert all(np.array_equal(new, old) for new, old in edges), (
        "The first and last rows and columns keep their old values; only interior "
        "points change."
    )


def test_random_grid_matches_numpy_slices():
    u = np.random.default_rng(8).random((40, 30))
    got = heat_step(u, 0.15)
    expected = slices(u, 0.15)
    assert np.allclose(got, expected), (
        f"On a random 40 by 30 grid with k = 0.15, heat_step differs from the "
        f"slice version by up to {np.abs(got - expected).max():.3g}."
    )


def test_stays_compiled():
    assert isinstance(heat_step, Dispatcher), (
        "heat_step runs as plain Python. Keep @njit above it and write the step as "
        "a loop."
    )


def test_runs_faster_than_the_column_first_loop():
    u = np.random.default_rng(9).random((2000, 2000))
    ratio = speedup(by_column, heat_step, u, 0.1, repeat=25)
    assert ratio >= TARGET, (
        f"heat_step runs {ratio:.1f} times as fast as the column-first loop on a "
        f"2000 by 2000 grid; it needs {TARGET}. Put the column index in the inner "
        f"loop."
    )
