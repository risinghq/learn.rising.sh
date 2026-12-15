import pytest
from pytest import approx

from lagrange import lagrange


def test_passes_through_every_point():
    xs, ys = [0.0, 1.0, 3.0, 4.0], [2.0, -1.0, 5.0, 0.5]
    for xi, yi in zip(xs, ys):
        got = lagrange(xs, ys, xi)
        assert got == approx(yi), f"The curve must pass through ({xi}, {yi}). lagrange returns {got}."


def test_a_parabola_is_recovered_from_three_points():
    got = lagrange([0, 1, 2], [1, 3, 7], 3)
    assert got == approx(13.0), (
        f"The points lie on x^2 + x + 1, which is 13 at 3. lagrange returns {got}."
    )


def test_a_line_from_two_points():
    got = lagrange([1.0, 3.0], [2.0, 6.0], 2.0)
    assert got == approx(4.0), f"The line through (1, 2) and (3, 6) is 4 at 2. lagrange returns {got}."


def test_one_point_is_a_constant():
    got = lagrange([2.0], [7.0], 100.0)
    assert got == approx(7.0), f"One point gives the constant 7. lagrange returns {got}."


def test_the_order_of_the_points_does_not_matter():
    a = lagrange([0.0, 1.0, 2.0], [1.0, 3.0, 7.0], 1.5)
    b = lagrange([2.0, 0.0, 1.0], [7.0, 1.0, 3.0], 1.5)
    assert a == approx(b), f"The same points in another order must give the same curve: {a} against {b}."


def test_repeated_x_is_rejected():
    with pytest.raises(ValueError):
        lagrange([0.0, 1.0, 1.0], [1.0, 2.0, 3.0], 0.5)
