import numpy as np
from numba.core.dispatcher import Dispatcher

from escape_time import escape_time
from speedup import speedup

TARGET = 4
"""@njit runs these loops about 9 times as fast: plain Python's complex arithmetic already runs in C.
NumPy's masked version reaches about 6 and a compacting one about 11, so the speed alone
cannot tell loops from NumPy; test_stays_compiled does."""


def plain(re, im, limit):
    result = [[limit] * len(re) for _ in im]
    for row, y in enumerate(im):
        for col, x in enumerate(re):
            c = complex(x, y)
            z = 0j
            for n in range(1, limit + 1):
                z = z * z + c
                if abs(z) > 2.0:
                    result[row][col] = n
                    break
    return result


def test_points_on_the_real_axis():
    got = escape_time(np.array([-2.0, 0.0, 1.0, 2.0]), np.array([0.0]), 20)
    assert got.tolist() == [[20, 20, 3, 2]], (
        f"With c = -2 the orbit settles at 2 and c = 0 stays at 0, so both reach "
        f"the limit of 20. c = 1 gives 1, 2, 5 and c = 2 gives 2, 6: they pass 2 "
        f"at steps 3 and 2. escape_time returns {got.tolist()}."
    )


def test_a_point_past_two_escapes_at_the_first_step():
    got = escape_time(np.array([2.0]), np.array([2.0]), 20)
    assert got.tolist() == [[1]], (
        f"c = 2 + 2i has |c| ≈ 2.83, so z₁ = c is already past 2. "
        f"escape_time returns {got.tolist()}."
    )


def test_rows_follow_im_and_columns_follow_re():
    got = escape_time(np.array([0.0, 1.0]), np.array([0.0, 2.0, 1.0]), 20)
    assert got.shape == (3, 2), (
        f"Three values of im and two of re give 3 rows of 2. "
        f"escape_time returns shape {got.shape}."
    )


def test_a_grid_matches_plain_python():
    re = np.linspace(-2.0, 0.6, 27)
    im = np.linspace(-1.2, 1.2, 13)
    got = escape_time(re, im, 50)
    expected = plain(re, im, 50)
    assert got.tolist() == expected, (
        f"On a 13 by 27 grid over [-2, 0.6] × [-1.2, 1.2] with a limit of 50, "
        f"escape_time differs from plain Python in "
        f"{int((np.array(expected) != got).sum())} points."
    )


def test_stays_compiled():
    assert isinstance(escape_time, Dispatcher), (
        "escape_time runs as plain Python. Keep @njit above it and loop over the "
        "points, so each one stops as soon as it escapes."
    )


def test_runs_four_times_faster_than_plain_python():
    re = np.linspace(-2.0, 0.6, 200)
    im = np.linspace(-1.2, 1.2, 150)
    ratio = speedup(plain, escape_time, re, im, 50)
    assert ratio >= TARGET, (
        f"escape_time runs {ratio:.0f} times as fast as plain Python on a 150 by "
        f"200 grid; it needs {TARGET}. Keep @njit and loop over the points."
    )
