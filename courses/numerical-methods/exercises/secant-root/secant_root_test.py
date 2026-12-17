import math

import pytest

from secant_root import secant


def test_finds_the_square_root_of_two():
    got = secant(lambda x: x**2 - 2, 1.0, 2.0, 1e-12, 50)
    assert got == pytest.approx(math.sqrt(2), abs=1e-10), (
        f"The root of x^2 - 2 between 1 and 2 is {math.sqrt(2)}. secant returns {got}."
    )


def test_finds_the_root_of_a_cubic():
    got = secant(lambda x: x**3 - 2 * x - 5, 2.0, 3.0, 1e-12, 50)
    assert got == pytest.approx(2.0945514815423265, abs=1e-10), (
        f"x^3 - 2x - 5 has a root at 2.09455148. secant returns {got}."
    )


def test_works_without_a_bracket():
    got = secant(lambda x: math.cos(x) - x, 2.0, 3.0, 1e-12, 50)
    assert got == pytest.approx(0.7390851332151607, abs=1e-10), (
        f"cos(x) = x at 0.73908513, though both starts lie above it. secant returns {got}."
    )


def test_calls_f_once_per_step():
    calls = []

    def f(x):
        calls.append(x)
        return x**2 - 2

    secant(f, 1.0, 2.0, 1e-12, 50)
    assert len(calls) <= 10, (
        "The secant method needs about 7 steps here, one call each. "
        f"secant called f {len(calls)} times."
    )


def test_raises_on_a_flat_secant():
    with pytest.raises(ValueError):
        secant(lambda x: x**2 - 2, -1.0, 1.0, 1e-12, 50)


def test_raises_when_the_limit_is_too_small():
    with pytest.raises(ValueError):
        secant(lambda x: x**2 - 2, 1.0, 2.0, 1e-12, 3)
