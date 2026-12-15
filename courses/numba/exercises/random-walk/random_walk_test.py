import random

import numpy as np
from numba.core.dispatcher import Dispatcher

from random_walk import final_positions
from speedup import speedup

TARGET = 3
"""@njit runs this loop about 5 times as fast as plain Python with random.random()."""


def plain(walkers, steps, seed):
    rng = random.Random(seed)
    out = [0] * walkers
    for w in range(walkers):
        position = 0
        for _ in range(steps):
            position += 1 if rng.random() < 0.5 else -1
        out[w] = position
    return out


def test_one_entry_per_walker():
    got = final_positions(7, 10, 1)
    assert got.shape == (7,), (
        f"Seven walkers give an array of 7 positions. final_positions returns "
        f"shape {got.shape}."
    )


def test_every_position_has_the_parity_of_the_step_count():
    got = final_positions(50, 11, 2)
    assert (np.abs(got) % 2 == 1).all() and (np.abs(got) <= 11).all(), (
        f"After 11 steps of +1 or -1 a position is odd and between -11 and 11. "
        f"final_positions returns {got.tolist()}."
    )


def test_the_spread_grows_as_the_square_root_of_the_steps():
    got = final_positions(20_000, 100, 3)
    spread = float(got.std())
    assert 9.5 < spread < 10.5, (
        f"After 100 steps the positions have a standard deviation of 10. "
        f"final_positions returns {spread:.2f}."
    )
    assert abs(float(got.mean())) < 0.3, (
        f"A fair walk has a mean near 0. final_positions returns a mean of "
        f"{float(got.mean()):.2f}."
    )


def test_the_same_seed_gives_the_same_walks():
    first = final_positions(30, 50, 5)
    second = final_positions(30, 50, 5)
    assert first.tolist() == second.tolist(), (
        "Two calls with seed 5 gave different positions. Seed Numba's generator "
        "once, inside the compiled function."
    )


def test_walkers_do_not_repeat_each_other():
    got = final_positions(200, 100, 6)
    assert len(set(got.tolist())) > 10, (
        "The walkers ended in almost the same places. Seed once before the "
        "loops, not for every walker."
    )


def test_stays_compiled():
    assert isinstance(final_positions, Dispatcher), (
        "final_positions runs as plain Python. Keep @njit above it."
    )


def test_runs_three_times_faster_than_plain_python():
    ratio = speedup(plain, final_positions, 2000, 500, 1)
    assert ratio >= TARGET, (
        f"final_positions runs {ratio:.0f} times as fast as plain Python on 2,000 "
        f"walkers of 500 steps; it needs {TARGET}. Keep @njit and loop."
    )
