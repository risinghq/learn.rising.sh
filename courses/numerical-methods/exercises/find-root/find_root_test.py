import math

import pytest

from find_root import bisect


def test_finds_the_square_root_of_two():
    got = bisect(lambda x: x**2 - 2, 0.0, 2.0, 1e-9)
    assert got == pytest.approx(math.sqrt(2), abs=1e-9), (
        f"The root of x^2 - 2 in [0, 2] is {math.sqrt(2)}. bisect returns {got}."
    )


def test_finds_a_root_when_f_falls_across_the_interval():
    got = bisect(lambda x: 1 - x, 0.0, 3.0, 1e-9)
    assert got == pytest.approx(1.0, abs=1e-9), (
        f"1 - x is positive at 0 and negative at 3. Its root is 1. bisect returns {got}."
    )


def test_finds_a_root_with_both_ends_negative_side_first():
    got = bisect(math.cos, 0.0, 3.0, 1e-9)
    assert got == pytest.approx(math.pi / 2, abs=1e-9), (
        f"cos is 1 at 0 and about -0.99 at 3. Its root is pi/2. bisect returns {got}."
    )


def test_a_root_at_an_end_is_returned():
    got = bisect(lambda x: x, 0.0, 1.0, 1e-9)
    assert got == pytest.approx(0.0, abs=1e-9), (
        f"f(0) is already 0, so 0 is the root. bisect returns {got}."
    )


def test_a_looser_tolerance_uses_fewer_calls():
    calls = []

    def f(x):
        calls.append(x)
        return x - 0.3

    bisect(f, 0.0, 1.0, 1e-3)
    assert len(calls) < 60, (
        f"A tolerance of 1e-3 on a width of 1 needs about 10 halvings. bisect called f {len(calls)} times."
    )


def test_rejects_an_interval_with_no_sign_change():
    with pytest.raises(ValueError):
        bisect(lambda x: x**2 + 1, -1.0, 1.0, 1e-9)
