import math

import pytest
from pytest import approx

from simpson import simpson


def test_a_parabola_is_exact_with_two_slices():
    got = simpson(lambda x: x**2, 0.0, 3.0, 2)
    assert got == approx(9.0), f"The area under x^2 from 0 to 3 is 9. simpson returns {got}."


def test_a_cubic_is_exact():
    got = simpson(lambda x: x**3, 0.0, 2.0, 2)
    assert got == approx(4.0), (
        f"Simpson's rule is exact up to degree 3. The area under x^3 from 0 to 2 is 4. simpson returns {got}."
    )


def test_a_line_and_a_constant():
    assert simpson(lambda x: 2 * x + 1, 1.0, 3.0, 4) == approx(10.0), "2x + 1 on [1, 3] has area 10."
    assert simpson(lambda x: 5.0, 0.0, 2.0, 6) == approx(10.0), "5 on [0, 2] has area 10."


def test_sine_with_a_few_slices():
    got = simpson(math.sin, 0.0, math.pi, 4)
    assert got == approx(2.0045597549844207), (
        f"Four slices of sin on [0, pi] give 2.00456. simpson returns {got}."
    )


def test_sine_converges():
    got = simpson(math.sin, 0.0, math.pi, 100)
    assert got == approx(2.0, abs=1e-7), (
        f"With 100 slices the area under sin is within 1e-7 of 2. simpson returns {got}."
    )


def test_rejects_an_odd_number_of_slices():
    with pytest.raises(ValueError):
        simpson(math.sin, 0.0, math.pi, 5)
