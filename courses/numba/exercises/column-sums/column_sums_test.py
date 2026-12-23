import numpy as np
from numba import njit
from numba.core.dispatcher import Dispatcher

from column_sums import column_sums
from speedup import speedup

TARGET = 1.5
"""On a 2000 by 2000 array the row-first loop runs about 4 times as fast as the column-first one,
and under 2 times on some busy machines. The column-first loop itself scores about 1."""


@njit
def by_column(a):
    out = np.zeros(a.shape[1])
    for j in range(a.shape[1]):
        for i in range(a.shape[0]):
            out[j] += a[i, j]
    return out


def test_a_two_by_three_array():
    got = column_sums(np.arange(6.0).reshape(2, 3))
    assert got.tolist() == [3.0, 5.0, 7.0], (
        f"The rows are 0, 1, 2 and 3, 4, 5, so the columns add to 3, 5 and 7. "
        f"column_sums returns {got.tolist()}."
    )


def test_one_entry_per_column():
    got = column_sums(np.ones((4, 7)))
    assert got.shape == (7,), (
        f"A 4 by 7 array has 7 columns, so the result has 7 entries. "
        f"column_sums returns shape {got.shape}."
    )


def test_random_values_match_numpy():
    a = np.random.default_rng(5).normal(size=(60, 40))
    got = column_sums(a)
    expected = a.sum(axis=0)
    assert np.allclose(got, expected), (
        f"On a 60 by 40 normal array, column_sums differs from a.sum(axis=0) by up "
        f"to {np.abs(got - expected).max():.3g}."
    )


def test_stays_compiled():
    assert isinstance(column_sums, Dispatcher), (
        "column_sums runs as plain Python. Keep @njit above it."
    )


def test_runs_faster_than_the_column_first_loop():
    a = np.random.default_rng(6).random((2000, 2000))
    ratio = speedup(by_column, column_sums, a, repeat=15)
    assert ratio >= TARGET, (
        f"column_sums runs {ratio:.1f} times as fast as the column-first loop on a "
        f"2000 by 2000 array; it needs {TARGET}. Put the column index in the inner "
        f"loop, so each row is read from start to end."
    )
