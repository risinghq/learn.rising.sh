import math

from pytest import approx

from rk4_step import rk4_step


def oscillator(y):
    return [y[1], -y[0]]


def test_growth_matches_the_taylor_series():
    got = rk4_step(lambda y: [y[0]], [1.0], 0.1)
    assert got == approx([1.1051708333333332], abs=1e-12), (
        f"For y' = y from y = 1 with dt = 0.1, rk4_step returns {got!r}."
    )


def test_one_oscillator_step():
    got = rk4_step(oscillator, [1.0, 0.0], 0.1)
    assert got == approx([0.9950041666666667, -0.09983333333333333], abs=1e-12), (
        f"For the oscillator from [1, 0] with dt = 0.1, rk4_step returns {got!r}."
    )


def test_ten_steps_reach_the_exact_motion():
    y = [1.0, 0.0]
    for _ in range(10):
        y = rk4_step(oscillator, y, 0.1)
    assert y == approx([math.cos(1), -math.sin(1)], abs=1e-6), (
        f"After ten steps of 0.1 from [1, 0], rk4_step gives {y!r}."
    )


def test_the_input_list_is_untouched():
    y = [1.0, 0.0]
    rk4_step(oscillator, y, 0.1)
    assert y == [1.0, 0.0], f"rk4_step changed its input to {y!r}."


def test_three_components():
    got = rk4_step(lambda y: [-y[0], -2 * y[1], 0.0], [1.0, 1.0, 5.0], 0.1)
    expected = [math.exp(-0.1), math.exp(-0.2), 5.0]
    assert got == approx(expected, abs=1e-5), (
        f"For three decoupled components, rk4_step returns {got!r}."
    )
