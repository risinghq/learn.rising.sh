import math

from pytest import approx

from trapezoid import trapezoid


def test_a_constant():
    got = trapezoid(lambda x: 5.0, 0.0, 2.0, 4)
    assert got == approx(10.0), f"The area of height 5 over width 2 is 10. trapezoid returns {got}."


def test_a_line_is_exact_for_one_slice():
    got = trapezoid(lambda x: x, 0.0, 4.0, 1)
    assert got == approx(8.0), f"The area under x from 0 to 4 is 8. trapezoid returns {got}."


def test_a_line_is_exact_for_many_slices():
    got = trapezoid(lambda x: 2 * x + 1, 1.0, 3.0, 7)
    assert got == approx(10.0), (
        f"The area under 2x + 1 from 1 to 3 is 10. trapezoid returns {got}."
    )


def test_a_parabola_overshoots_by_the_known_amount():
    got = trapezoid(lambda x: x**2, 0.0, 1.0, 2)
    assert got == approx(0.375), (
        f"Two slices of x^2 on [0, 1] give 0.25 * (0 / 2 + 0.25 + 1 / 2) = 0.375. trapezoid returns {got}."
    )


def test_sine_converges_with_more_slices():
    got = trapezoid(math.sin, 0.0, math.pi, 1000)
    assert got == approx(2.0, abs=1e-5), (
        f"The area under sin from 0 to pi is 2. trapezoid with 1000 slices returns {got}."
    )


def test_a_reversed_interval_is_negative():
    got = trapezoid(lambda x: x, 4.0, 0.0, 4)
    assert got == approx(-8.0), (
        f"Integrating from 4 down to 0 gives minus the area, -8. trapezoid returns {got}."
    )
