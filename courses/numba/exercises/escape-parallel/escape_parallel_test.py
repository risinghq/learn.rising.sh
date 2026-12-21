import numpy as np
import pytest
from numba import get_num_threads, njit
from numba.core.dispatcher import Dispatcher

from escape_parallel import escape_time
from speedup import own_share

LIMIT = 0.8
"""With two threads the calling one does about half the work, busy machine or not. A loop on one
thread does all of it."""


@njit
def serial(re, im, limit):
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


def test_points_on_the_real_axis():
    got = escape_time(np.array([-2.0, 0.0, 1.0, 2.0]), np.array([0.0]), 20)
    assert got.tolist() == [[20, 20, 3, 2]], (
        f"c = -2 and c = 0 reach the limit of 20; c = 1 and c = 2 pass 2 at steps "
        f"3 and 2. escape_time returns {got.tolist()}."
    )


def test_a_grid_matches_the_serial_loop():
    re = np.linspace(-2.0, 0.6, 61)
    im = np.linspace(-1.2, 1.2, 37)
    got = escape_time(re, im, 60)
    expected = serial(re, im, 60)
    assert np.array_equal(got, expected), (
        f"On a 37 by 61 grid with a limit of 60, escape_time differs from the "
        f"serial loop in {int((got != expected).sum())} points. Each row must be "
        f"written by exactly one thread."
    )


def test_stays_compiled():
    assert isinstance(escape_time, Dispatcher), (
        "escape_time runs as plain Python. Keep @njit(parallel=True) above it."
    )


@pytest.mark.skipif(get_num_threads() < 2, reason="Numba has one thread here.")
def test_uses_more_than_one_core():
    re = np.linspace(-2.0, 0.6, 600)
    im = np.linspace(-1.2, 1.2, 400)
    share = own_share(escape_time, re, im, 100)
    assert share <= LIMIT, (
        f"One thread does {share:.0%} of the work on a 400 by 600 grid; it may do "
        f"{LIMIT:.0%} at most. Write @njit(parallel=True) and loop over the rows with "
        f"prange."
    )
