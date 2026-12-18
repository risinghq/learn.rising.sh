from best_angle import best_angle


def test_no_drag_is_forty_five():
    got = best_angle(0.0)
    assert got == 45, f"With no drag the best angle is 45, got {got!r}."


def test_drag_lowers_the_best_angle():
    for c, want in [(0.05, 43), (0.1, 41), (0.2, 39)]:
        got = best_angle(c)
        assert got == want, f"With c = {c} the best angle is {want}, got {got!r}."


def test_returns_a_whole_angle():
    got = best_angle(0.02)
    assert isinstance(got, int) and 1 <= got <= 89, (
        f"The answer is a whole angle from 1 to 89, got {got!r}."
    )
