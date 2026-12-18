import math

from pytest import approx

from landing_range import landing_range


def no_drag(angle, v0=10.0):
    return v0 * v0 * math.sin(2 * math.radians(angle)) / 9.8


def test_no_drag_matches_the_formula():
    for angle in (15, 45, 70):
        got = landing_range(angle, 0.0)
        assert got == approx(no_drag(angle), rel=1e-4), (
            f"At {angle} degrees with no drag the range is {no_drag(angle):.4f}, got {got!r}."
        )


def test_drag_shortens_the_throw():
    for angle in (20, 45, 70):
        with_drag = landing_range(angle, 0.05)
        assert with_drag < landing_range(angle, 0.0) - 0.5, (
            f"At {angle} degrees drag should cost the ball range, got {with_drag!r}."
        )


def test_known_range_with_drag():
    got = landing_range(45, 0.05)
    assert got == approx(7.43, abs=0.01), (
        f"At 45 degrees with c = 0.05 the range is about 7.43, got {got!r}."
    )


def test_more_drag_means_less_range():
    ranges = [landing_range(40, c) for c in (0.0, 0.02, 0.05, 0.1)]
    assert ranges == sorted(ranges, reverse=True), (
        f"The range should fall as c grows, got {ranges!r}."
    )
