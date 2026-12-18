from section_points import section_points


def test_follows_the_push():
    for f in (0.1, 0.5):
        got = section_points(f)
        assert got == 1, f"At f = {f} the swing follows the push, so one point, got {got!r}."


def test_period_doubled():
    got = section_points(0.9)
    assert got == 2, f"At f = 0.9 the swing repeats every second push, so two points, got {got!r}."


def test_chaos():
    got = section_points(1.2)
    assert got == 40, f"At f = 1.2 no point repeats, so 40 points, got {got!r}."
