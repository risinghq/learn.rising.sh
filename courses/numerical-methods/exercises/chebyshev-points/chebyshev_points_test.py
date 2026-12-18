from math import prod

from pytest import approx

from chebyshev_points import chebyshev_points


def test_returns_n_points():
    got = chebyshev_points(7, 0.0, 1.0)
    assert len(got) == 7, f"Seven points were asked for. chebyshev_points returns {len(got)}."


def test_points_lie_strictly_inside_the_interval():
    for x in chebyshev_points(9, 2.0, 5.0):
        assert 2.0 < x < 5.0, f"Every point lies strictly inside (2, 5), but one is {x}."


def test_points_are_distinct():
    got = chebyshev_points(6, -1.0, 1.0)
    assert len(set(got)) == 6, f"The points must all differ. chebyshev_points returns {got}."


def test_points_are_symmetric_about_the_middle():
    got = sorted(chebyshev_points(6, 1.0, 3.0))
    for low, high in zip(got, reversed(got)):
        assert low + high == approx(4.0), (
            f"Points come in pairs around 2, so {low} needs a partner at {4.0 - low}. Got {got}."
        )


def test_one_point_is_the_middle():
    got = chebyshev_points(1, 2.0, 6.0)
    assert got == approx([4.0]), f"One point sits at the middle, 4. chebyshev_points returns {got}."


def test_omega_is_as_small_as_chebyshev_allows():
    n, a, b = 8, 0.0, 4.0
    xs = chebyshev_points(n, a, b)
    grid = [a + (b - a) * k / 4000 for k in range(4001)]
    largest = max(abs(prod(x - xi for xi in xs)) for x in grid)
    expected = 2 ** (1 - n) * ((b - a) / 2) ** n
    assert largest == approx(expected, rel=1e-3), (
        f"The largest |omega| on [0, 4] should be 2^(1 - n) ((b - a)/2)^n = {expected}. "
        f"These points give {largest}."
    )
