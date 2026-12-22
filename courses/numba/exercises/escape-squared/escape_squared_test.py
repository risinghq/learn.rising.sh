import numpy as np
from numba import njit
from numba.core.dispatcher import Dispatcher

from escape_squared import escape_time
from speedup import speedup

TARGET = 1.5
"""Comparing |z|² with 4 runs these loops about 2.7 times as fast as abs(z) does. Both
sides are compiled, so the ratio does not depend on how fast the machine runs Python."""


@njit
def with_root(re, im, limit):
    result = np.empty((len(im), len(re)), np.int64)
    for row in range(len(im)):
        for col in range(len(re)):
            c = complex(re[col], im[row])
            z = 0j
            count = limit
            for n in range(1, limit + 1):
                z = z * z + c
                if abs(z) > 2.0:
                    count = n
                    break
            result[row, col] = count
    return result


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
        f"c = 1 gives 1, 2, 5 and c = 2 gives 2, 6: they pass 2 at steps 3 and 2, "
        f"while c = -2 and c = 0 never do. escape_time returns {got.tolist()}."
    )


def test_a_point_on_the_circle_of_radius_two_has_not_escaped():
    got = escape_time(np.array([-2.0]), np.array([0.0]), 5)
    assert got.tolist() == [[5]], (
        f"c = -2 gives z = -2, 2, 2, ... and |z| = 2 is not past 2. "
        f"escape_time returns {got.tolist()}."
    )


def test_a_grid_matches_plain_python():
    re = np.linspace(-2.0, 0.6, 27)
    im = np.linspace(-1.2, 1.2, 13)
    got = escape_time(re, im, 50)
    expected = plain(re, im, 50)
    assert got.tolist() == expected, (
        f"On a 13 by 27 grid with a limit of 50, escape_time differs from plain "
        f"Python in {int((np.array(expected) != got).sum())} points."
    )


def test_stays_compiled():
    assert isinstance(escape_time, Dispatcher), (
        "escape_time runs as plain Python. Keep @njit above it."
    )


def test_runs_faster_than_the_loop_with_a_square_root():
    re = np.linspace(-2.0, 0.6, 200)
    im = np.linspace(-1.2, 1.2, 150)
    ratio = speedup(with_root, escape_time, re, im, 50, repeat=25)
    assert ratio >= TARGET, (
        f"escape_time runs {ratio:.1f} times as fast as the starter on a 150 by 200 "
        f"grid; it needs {TARGET}. The starter takes a square root at every step."
    )
