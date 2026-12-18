from period_doubling import doubling_point


def test_first_split():
    got = doubling_point(1, 2.8, 3.1)
    assert got == 3.0, f"The fixed point splits at 3, got {got!r}."


def test_second_split():
    got = doubling_point(2, 3.3, 3.5)
    assert got == 3.449, f"The 2-cycle splits at 3.449, got {got!r}."


def test_third_split():
    got = doubling_point(4, 3.5, 3.55)
    assert got == 3.544, f"The 4-cycle splits at 3.544, got {got!r}."


def test_fourth_split():
    got = doubling_point(8, 3.55, 3.57)
    assert got == 3.564, f"The 8-cycle splits at 3.564, got {got!r}."
