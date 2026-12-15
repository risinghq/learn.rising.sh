import math

from pytest import approx

from central_difference import central_difference


def test_a_line_has_its_slope():
    got = central_difference(lambda x: 3 * x + 1, 5.0, 0.1)
    assert got == approx(3.0), f"3x + 1 has slope 3 everywhere. central_difference returns {got}."


def test_a_quadratic_is_exact_for_any_step():
    got = central_difference(lambda x: x**2, 2.0, 0.5)
    assert got == approx(4.0), (
        f"The slope of x^2 at 2 is 4, and the central difference is exact for a quadratic. It returns {got}."
    )


def test_sine_is_close_for_a_small_step():
    got = central_difference(math.sin, 1.0, 1e-4)
    assert got == approx(math.cos(1.0), abs=1e-8), (
        f"The slope of sin at 1 is {math.cos(1.0)}. central_difference returns {got}."
    )


def test_the_step_is_not_assumed():
    got = central_difference(lambda x: x**3, 1.0, 1.0)
    assert got == approx(4.0), (
        f"With h = 1, (f(2) - f(0)) / 2 = (8 - 0) / 2 = 4. central_difference returns {got}."
    )


def test_looks_on_both_sides():
    got = central_difference(lambda x: abs(x), 0.0, 0.1)
    assert got == approx(0.0), (
        f"|x| is symmetric about 0, so the two sides cancel and the result is 0. It returns {got}."
    )
