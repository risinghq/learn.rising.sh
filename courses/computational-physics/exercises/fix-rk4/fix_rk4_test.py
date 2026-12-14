import math

from pytest import approx

from fix_rk4 import rk4_step


def oscillator(y):
    return [y[1], -y[0]]


def test_one_step():
    got = rk4_step(oscillator, [1.0, 0.0], 0.1)
    assert got == approx([0.9950041666666667, -0.09983333333333333], abs=1e-12), (
        f"For the oscillator from [1, 0] with dt = 0.1, rk4_step returns {got!r}."
    )


def test_ten_steps():
    y = [1.0, 0.0]
    for _ in range(10):
        y = rk4_step(oscillator, y, 0.1)
    assert y == approx([math.cos(1), -math.sin(1)], abs=1e-6), (
        f"After ten steps of 0.1 from [1, 0], rk4_step gives {y!r}."
    )


def test_energy_after_a_thousand_steps():
    y = [1.0, 0.0]
    for _ in range(1000):
        y = rk4_step(oscillator, y, 0.1)
    energy = 0.5 * (y[0] ** 2 + y[1] ** 2)
    assert energy == approx(0.5, abs=1e-4), f"After 1000 steps of 0.1 the energy is {energy!r}."
