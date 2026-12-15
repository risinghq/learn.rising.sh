import math
import random

from numba.core.dispatcher import Dispatcher

from estimate_pi import estimate_pi
from speedup import speedup

TARGET = 3
"""@njit runs this loop about 5 times as fast as plain Python with random.random()."""


def plain(n, seed):
    rng = random.Random(seed)
    inside = 0
    for _ in range(n):
        x = rng.random()
        y = rng.random()
        if x * x + y * y < 1.0:
            inside += 1
    return 4.0 * inside / n


def test_a_million_points_land_near_pi():
    got = estimate_pi(1_000_000, 1)
    assert abs(got - math.pi) < 0.01, (
        f"A million points give pi within about 0.002, and 0.01 is five times "
        f"that. estimate_pi returns {got!r}."
    )


def test_the_same_seed_gives_the_same_estimate():
    first = estimate_pi(10_000, 7)
    second = estimate_pi(10_000, 7)
    assert first == second, (
        f"Two calls with seed 7 returned {first!r} and {second!r}. Seed Numba's "
        f"generator inside the compiled function."
    )


def test_another_seed_gives_another_estimate():
    a = estimate_pi(10_000, 7)
    b = estimate_pi(10_000, 8)
    assert a != b, f"Seeds 7 and 8 both returned {a!r}. The seed is not used."


def test_stays_compiled():
    assert isinstance(estimate_pi, Dispatcher), (
        "estimate_pi runs as plain Python. Keep @njit above it."
    )


def test_runs_three_times_faster_than_plain_python():
    ratio = speedup(plain, estimate_pi, 1_000_000, 3)
    assert ratio >= TARGET, (
        f"estimate_pi runs {ratio:.0f} times as fast as plain Python on a million "
        f"points; it needs {TARGET}. Keep @njit and loop over the points."
    )
