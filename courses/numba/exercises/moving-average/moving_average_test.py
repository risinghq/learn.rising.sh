import numpy as np
from numba.core.dispatcher import Dispatcher
from pytest import approx

from moving_average import moving_average
from speedup import speedup

TARGET = 1500
"""A running total does w times less work than adding each window up again. Compiled, that
is about 12,000 times as fast as plain Python on a window of 500; the starter reaches about 130."""


def plain(x, w):
    out = [0.0] * (len(x) - w + 1)
    for i in range(len(out)):
        total = 0.0
        for j in range(w):
            total += x[i + j]
        out[i] = total / w
    return out


def test_a_window_of_two():
    got = moving_average(np.array([1.0, 2.0, 6.0, 3.0]), 2)
    assert got.tolist() == approx([1.5, 4.0, 4.5]), (
        f"The windows [1, 2], [2, 6] and [6, 3] have means 1.5, 4 and 4.5. "
        f"moving_average returns {got.tolist()}."
    )


def test_a_window_the_size_of_the_array_gives_one_mean():
    got = moving_average(np.array([2.0, 4.0, 9.0]), 3)
    assert got.tolist() == approx([5.0]), (
        f"One window covers all three values, with mean 5. "
        f"moving_average returns {got.tolist()}."
    )


def test_a_window_of_one_returns_the_values():
    x = np.array([3.0, 1.0, 4.0, 1.0, 5.0])
    got = moving_average(x, 1)
    assert got.tolist() == approx(x.tolist()), (
        f"A window of 1 is each value alone. moving_average returns {got.tolist()}."
    )


def test_random_values_match_plain_python():
    x = np.random.default_rng(3).random(300)
    got = moving_average(x, 17)
    assert got.tolist() == approx(plain(x, 17), rel=1e-9), (
        "On 300 random values with a window of 17, moving_average differs from "
        "the mean of each window."
    )


def test_stays_compiled():
    assert isinstance(moving_average, Dispatcher), (
        "moving_average runs as plain Python. Keep @njit above it."
    )


def test_runs_much_faster_than_adding_each_window():
    x = np.random.default_rng(4).random(5000)
    ratio = speedup(plain, moving_average, x, 500, repeat=3)
    assert ratio >= TARGET, (
        f"moving_average runs {ratio:.0f} times as fast as plain Python adding "
        f"each window up, on 5,000 values and a window of 500; it needs {TARGET}. "
        f"Compiling alone is not enough: do fewer additions."
    )
