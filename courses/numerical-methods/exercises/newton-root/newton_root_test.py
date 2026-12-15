import math

import pytest

from newton_root import newton


def test_finds_the_square_root_of_two():
    got = newton(lambda x: x**2 - 2, lambda x: 2 * x, 1.0, 1e-12, 50)
    assert got == pytest.approx(math.sqrt(2), abs=1e-10), (
        f"The root of x^2 - 2 near 1 is {math.sqrt(2)}. newton returns {got}."
    )


def test_finds_the_root_of_a_cubic():
    got = newton(lambda x: x**3 - 2 * x - 5, lambda x: 3 * x**2 - 2, 2.0, 1e-12, 50)
    assert got == pytest.approx(2.0945514815423265, abs=1e-10), (
        f"x^3 - 2x - 5 has a root at 2.09455148. newton returns {got}."
    )


def test_takes_the_nearer_root_from_the_start():
    got = newton(lambda x: x**2 - 4, lambda x: 2 * x, -3.0, 1e-12, 50)
    assert got == pytest.approx(-2.0, abs=1e-10), (
        f"Starting at -3 leads to the root -2. newton returns {got}."
    )


def test_converges_in_few_steps():
    calls = []

    def f(x):
        calls.append(x)
        return x**2 - 2

    newton(f, lambda x: 2 * x, 1.0, 1e-12, 50)
    assert len(calls) <= 8, (
        f"Newton's method needs about 5 steps here. newton called f {len(calls)} times."
    )


def test_raises_when_the_limit_is_too_small():
    with pytest.raises(ValueError):
        newton(lambda x: x**2 - 2, lambda x: 2 * x, 1.0, 1e-12, 2)


def test_raises_on_a_flat_start():
    with pytest.raises(ValueError):
        newton(lambda x: x**2 + 1, lambda x: 2 * x, 0.0, 1e-12, 50)
