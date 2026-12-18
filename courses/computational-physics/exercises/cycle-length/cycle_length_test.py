from cycle_length import cycle_length


def test_fixed_point_has_length_one():
    for mu in (2.5, 2.8):
        got = cycle_length(mu)
        assert got == 1, f"At mu = {mu} the orbit rests, so the length is 1, got {got!r}."


def test_period_doubling():
    for mu, want in [(3.2, 2), (3.5, 4), (3.55, 8)]:
        got = cycle_length(mu)
        assert got == want, f"At mu = {mu} the length is {want}, got {got!r}."


def test_window_of_three():
    got = cycle_length(3.83)
    assert got == 3, f"At mu = 3.83 the length is 3, got {got!r}."


def test_chaos_is_zero():
    for mu in (3.7, 3.9):
        got = cycle_length(mu)
        assert got == 0, f"At mu = {mu} the orbit never repeats, so the answer is 0, got {got!r}."
