import numpy as np

from histogram import counts
from speedup import speedup

TARGET = 40
"""@njit runs this loop about 140 times as fast; a third of that leaves room for slow machines."""


def plain(values, lo, hi, bins):
    result = [0] * bins
    for v in values:
        if lo <= v < hi:
            result[int((v - lo) / (hi - lo) * bins)] += 1
        elif v == hi:
            result[bins - 1] += 1
    return result


def test_five_values_in_two_bins():
    got = counts(np.array([0.1, 0.2, 0.7, 0.9, 0.4]), 0.0, 1.0, 2)
    assert list(got) == [3, 2], (
        f"0.1, 0.2 and 0.4 fall in [0, 0.5) and 0.7 and 0.9 in [0.5, 1]. "
        f"counts returns {got!r}."
    )


def test_the_top_edge_counts_in_the_last_bin():
    got = counts(np.array([0.0, 1.0]), 0.0, 1.0, 4)
    assert list(got) == [1, 0, 0, 1], (
        f"0 opens the first bin and 1, the top edge, closes the last, as in "
        f"np.histogram. counts returns {got!r}."
    )


def test_values_outside_the_range_are_left_out():
    got = counts(np.array([-0.5, 0.25, 1.5]), 0.0, 1.0, 2)
    assert list(got) == [1, 0], (
        f"Only 0.25 lies in [0, 1]. counts returns {got!r}."
    )


def test_random_values_match_plain_python():
    values = np.random.default_rng(3).normal(0.0, 1.0, 10_000)
    got = counts(values, -2.0, 2.0, 16)
    expected = plain(values, -2.0, 2.0, 16)
    assert list(got) == expected, (
        f"10,000 normal values in 16 bins over [-2, 2] give {expected}. "
        f"counts returns {list(got)}."
    )


def test_runs_forty_times_faster_than_plain_python():
    values = np.random.default_rng(4).random(300_000)
    ratio = speedup(plain, counts, values, 0.0, 1.0, 20)
    assert ratio >= TARGET, (
        f"counts runs {ratio:.0f} times as fast as plain Python on 300,000 values; "
        f"it needs {TARGET}. Keep @njit and loop over the values once."
    )
