import numpy as np
import pytest
from numba import get_num_threads
from numba.core.dispatcher import Dispatcher

from histogram_parallel import counts
from speedup import cores, own_share

LIMIT = 0.8
"""With two threads the calling one does about half the work, busy machine or not. A loop on one
thread does all of it."""


def test_five_values_in_two_bins():
    got = counts(np.array([0.1, 0.2, 0.7, 0.9, 0.4]), 0.0, 1.0, 2)
    assert list(got) == [3, 2], (
        f"0.1, 0.2 and 0.4 fall in [0, 0.5) and 0.7 and 0.9 in [0.5, 1]. "
        f"counts returns {np.asarray(got).tolist()}."
    )


def test_the_top_edge_counts_and_outside_values_do_not():
    got = counts(np.array([-0.5, 0.0, 1.0, 1.5]), 0.0, 1.0, 4)
    assert list(got) == [1, 0, 0, 1], (
        f"0 opens the first bin, 1 closes the last, and -0.5 and 1.5 are left out. "
        f"counts returns {np.asarray(got).tolist()}."
    )


def test_fewer_values_than_threads():
    got = counts(np.array([0.5]), 0.0, 1.0, 3)
    assert list(got) == [0, 1, 0], (
        f"One value of 0.5 lands in the middle of three bins. counts returns {np.asarray(got).tolist()}."
    )


def test_two_million_values_match_numpy():
    values = np.random.default_rng(10).random(2_000_000)
    expected, _ = np.histogram(values, 8, (0.0, 1.0))
    # Two threads lose a count only while they overlap, and the system can keep both on one core
    # for seconds, so call until two cores are busy.
    results = []
    busy = 1.25 if get_num_threads() > 1 else 0
    cores(lambda: results.append(counts(values, 0.0, 1.0, 8)), enough=busy)
    got = next((r for r in results if not np.array_equal(r, expected)), results[-1])
    missing = int(expected.sum() - np.sum(got))
    assert np.array_equal(got, expected), (
        f"2,000,000 values in 8 bins give {expected.tolist()}. counts returns "
        f"{np.asarray(got).tolist()}, {missing:,} counts short. Two threads that add to the same "
        f"bin at once can lose one of the two additions; give each thread its own "
        f"counts."
    )


def test_stays_compiled():
    assert isinstance(counts, Dispatcher), (
        "counts runs as plain Python. Keep @njit(parallel=True) above it."
    )


@pytest.mark.skipif(get_num_threads() < 2, reason="Numba has one thread here.")
def test_uses_more_than_one_core():
    values = np.random.default_rng(11).random(10_000_000)
    share = own_share(counts, values, 0.0, 1.0, 10)
    assert share <= LIMIT, (
        f"One thread does {share:.0%} of the work on 10,000,000 values; it may do "
        f"{LIMIT:.0%} at most. Write @njit(parallel=True) and split the values over a "
        f"prange loop."
    )
