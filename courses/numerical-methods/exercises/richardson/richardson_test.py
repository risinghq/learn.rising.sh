import math

from pytest import approx

from richardson import richardson


def test_one_level_is_the_central_difference():
    got = richardson(lambda x: x**3, 1.0, 0.5, 1)
    assert got == approx(3.25), (
        f"With one level the answer is (f(1.5) - f(0.5)) / 1 = 3.25. richardson returns {got}."
    )


def test_two_levels_remove_the_h_squared_term():
    got = richardson(lambda x: x**3, 1.0, 0.5, 2)
    assert got == approx(3.0), (
        f"The central difference of x^3 is off by exactly h^2, and two levels remove it. "
        f"The slope at 1 is 3. richardson returns {got}."
    )


def test_three_levels_are_exact_for_degree_six():
    got = richardson(lambda x: x**6, 1.0, 0.5, 3)
    assert got == approx(6.0, abs=1e-12), (
        f"Three levels remove the h^2 and h^4 terms, so x^6 comes out exact. "
        f"The slope at 1 is 6. richardson returns {got}."
    )


def test_two_levels_are_not_enough_for_degree_six():
    got = richardson(lambda x: x**6, 1.0, 0.5, 2)
    assert got == approx(5.90625), (
        f"Two levels leave the h^4 term: with h = 0.5 the answer is 5.90625. richardson returns {got}."
    )


def test_sine_from_a_large_step():
    got = richardson(math.sin, 1.0, 0.4, 4)
    assert got == approx(math.cos(1.0), abs=1e-12), (
        f"Four levels from h = 0.4 reach cos(1) = {math.cos(1.0)} to 12 digits. richardson returns {got}."
    )
